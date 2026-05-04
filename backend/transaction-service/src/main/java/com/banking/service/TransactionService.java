package com.banking.service;

import com.banking.dto.TransferRequest;
import com.banking.model.Transaction;
import com.banking.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository txRepo;
    private final StringRedisTemplate redis;
    private final WebClient.Builder webClientBuilder;

    @Value("${services.account-service-url}")
    private String accountServiceUrl;

    @Value("${fraud.rapid-transfer-count:5}")
    private int rapidTransferCount;

    @Value("${fraud.rapid-transfer-window-minutes:10}")
    private int rapidTransferWindowMinutes;

    @Value("${fraud.large-amount-threshold:100000}")
    private double largeAmountThreshold;

    // ─── Public API ────────────────────────────────────────────────────────────

    @Transactional
    public Transaction transfer(TransferRequest req) {
        // Idempotency check — return existing result if this key was already processed
        return txRepo.findByIdempotencyKey(req.getIdempotencyKey())
                .orElseGet(() -> executeTransfer(req));
    }

    public Transaction recordDeposit(Long accountId, BigDecimal amount, String description) {
        Transaction tx = Transaction.builder()
                .referenceNumber(generateRef("DEP"))
                .destinationAccountId(accountId)
                .type(Transaction.TransactionType.DEPOSIT)
                .amount(amount)
                .description(description)
                .idempotencyKey(UUID.randomUUID().toString())
                .status(Transaction.TransactionStatus.COMPLETED)
                .build();
        return txRepo.save(tx);
    }

    public Transaction recordWithdrawal(Long accountId, BigDecimal amount, String description) {
        Transaction tx = Transaction.builder()
                .referenceNumber(generateRef("WDR"))
                .sourceAccountId(accountId)
                .type(Transaction.TransactionType.WITHDRAWAL)
                .amount(amount)
                .description(description)
                .idempotencyKey(UUID.randomUUID().toString())
                .status(Transaction.TransactionStatus.COMPLETED)
                .build();
        return txRepo.save(tx);
    }

    public Page<Transaction> getAccountTransactions(Long accountId, int page, int size) {
        return txRepo.findByAccountId(accountId, PageRequest.of(page, size));
    }

    public Page<Transaction> getAllTransactions(int page, int size) {
        return txRepo.findAll(PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    // ─── Core Transfer Logic ───────────────────────────────────────────────────

    private Transaction executeTransfer(TransferRequest req) {
        if (req.getSourceAccountId().equals(req.getDestinationAccountId()))
            throw new RuntimeException("Source and destination accounts must differ");

        // Persist in PENDING state first — gives us an audit trail even if it fails
        Transaction tx = txRepo.save(Transaction.builder()
                .referenceNumber(generateRef("TXN"))
                .sourceAccountId(req.getSourceAccountId())
                .destinationAccountId(req.getDestinationAccountId())
                .type(Transaction.TransactionType.TRANSFER_OUT)
                .amount(req.getAmount())
                .description(req.getDescription())
                .idempotencyKey(req.getIdempotencyKey())
                .status(Transaction.TransactionStatus.PENDING)
                .build());

        try {
            // Run fraud checks before touching balances
            FraudResult fraud = detectFraud(req);
            if (fraud.flagged()) {
                tx.setFlagged(true);
                tx.setFlagReason(fraud.reason());
                log.warn("Fraud flag on {}: {}", tx.getReferenceNumber(), fraud.reason());
            }

            // Debit source account via account-service (pessimistic lock applied there)
            callAccountService(req.getSourceAccountId(), "transfer-debit", req.getAmount());

            // Credit destination account via account-service
            callAccountService(req.getDestinationAccountId(), "transfer-credit", req.getAmount());

            // Mark primary record complete
            tx.setStatus(fraud.flagged()
                    ? Transaction.TransactionStatus.FLAGGED
                    : Transaction.TransactionStatus.COMPLETED);
            txRepo.save(tx);

            // Persist the mirror TRANSFER_IN record for the recipient's history
            txRepo.save(Transaction.builder()
                    .referenceNumber(tx.getReferenceNumber() + "-IN")
                    .sourceAccountId(req.getSourceAccountId())
                    .destinationAccountId(req.getDestinationAccountId())
                    .type(Transaction.TransactionType.TRANSFER_IN)
                    .amount(req.getAmount())
                    .description(req.getDescription())
                    .idempotencyKey(req.getIdempotencyKey() + "-mirror")
                    .status(tx.getStatus())
                    .flagged(tx.isFlagged())
                    .flagReason(tx.getFlagReason())
                    .build());

        } catch (Exception e) {
            tx.setStatus(Transaction.TransactionStatus.FAILED);
            txRepo.save(tx);
            log.error("Transfer {} failed: {}", tx.getReferenceNumber(), e.getMessage());
            throw new RuntimeException("Transfer failed: " + e.getMessage());
        }

        return tx;
    }

    // ─── Fraud Detection ───────────────────────────────────────────────────────

    private FraudResult detectFraud(TransferRequest req) {
        // Rule 1: Rapid successive transfers from the same account
        LocalDateTime windowStart = LocalDateTime.now()
                .minusMinutes(rapidTransferWindowMinutes);
        long recentCount = txRepo.countRecentTransfers(req.getSourceAccountId(), windowStart);
        if (recentCount >= rapidTransferCount) {
            return FraudResult.flagged(
                    recentCount + " transfers in last " + rapidTransferWindowMinutes + " minutes");
        }

        // Rule 2: Single transfer above large-amount threshold
        if (req.getAmount().compareTo(BigDecimal.valueOf(largeAmountThreshold)) > 0) {
            return FraudResult.flagged("Large transfer: ₹" + req.getAmount());
        }

        return FraudResult.clean();
    }

    // ─── Helpers ───────────────────────────────────────────────────────────────

    private void callAccountService(Long accountId, String action, BigDecimal amount) {
        String token = (String) SecurityContextHolder.getContext().getAuthentication().getCredentials();
        
        webClientBuilder
                .baseUrl(accountServiceUrl)
                .build()
                .post()
                .uri("/api/accounts/{id}/{action}", accountId, action)
                .header("Authorization", "Bearer " + token)
                .bodyValue(Map.of("amount", amount))
                .retrieve()
                .bodyToMono(String.class)
                .block(Duration.ofSeconds(10));
    }

    private String generateRef(String prefix) {
        return prefix + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 12)
                .toUpperCase();
    }

    // ─── Inner Record ──────────────────────────────────────────────────────────

    private record FraudResult(boolean flagged, String reason) {
        static FraudResult flagged(String reason) { return new FraudResult(true, reason); }
        static FraudResult clean()                { return new FraudResult(false, null); }
    }
}