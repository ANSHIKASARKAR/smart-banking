package com.banking.service;

import com.banking.dto.*;
import com.banking.model.Account;
import com.banking.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepo;
    private final StringRedisTemplate redis;

    public Account createAccount(Long userId, CreateAccountRequest req) {
        Account account = Account.builder()
                .accountNumber("ACC" + System.currentTimeMillis()
                        + UUID.randomUUID().toString().substring(0, 4).toUpperCase())
                .userId(userId)
                .accountType(Account.AccountType.valueOf(req.getAccountType()))
                .currency(req.getCurrency())
                .build();
        return accountRepo.save(account);
    }

    public List<Account> getUserAccounts(Long userId) {
        return accountRepo.findByUserId(userId);
    }

    public Account getAccount(Long accountId) {
        return accountRepo.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
    }

    @Transactional
    public Account deposit(Long accountId, MoneyRequest req) {
        if (req.getIdempotencyKey() != null) {
            String key = "idem:deposit:" + req.getIdempotencyKey();
            Boolean isNew = redis.opsForValue().setIfAbsent(key, "1", Duration.ofHours(24));
            if (Boolean.FALSE.equals(isNew)) {
                log.warn("Duplicate deposit: {}", req.getIdempotencyKey());
                return accountRepo.findById(accountId).orElseThrow();
            }
        }
        Account account = accountRepo.findByIdWithLock(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        if (account.getStatus() != Account.AccountStatus.ACTIVE)
            throw new RuntimeException("Account is not active");
        account.setBalance(account.getBalance().add(req.getAmount()));
        return accountRepo.save(account);
    }

    @Transactional
    public Account withdraw(Long accountId, MoneyRequest req) {
        if (req.getIdempotencyKey() != null) {
            String key = "idem:withdraw:" + req.getIdempotencyKey();
            Boolean isNew = redis.opsForValue().setIfAbsent(key, "1", Duration.ofHours(24));
            if (Boolean.FALSE.equals(isNew)) {
                log.warn("Duplicate withdraw: {}", req.getIdempotencyKey());
                return accountRepo.findById(accountId).orElseThrow();
            }
        }
        Account account = accountRepo.findByIdWithLock(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        if (account.getStatus() != Account.AccountStatus.ACTIVE)
            throw new RuntimeException("Account is not active");
        if (account.getBalance().compareTo(req.getAmount()) < 0)
            throw new RuntimeException("Insufficient balance");
        account.setBalance(account.getBalance().subtract(req.getAmount()));
        return accountRepo.save(account);
    }

    @Transactional
    public void transferDebit(Long accountId, BigDecimal amount) {
        Account account = accountRepo.findByIdWithLock(accountId)
                .orElseThrow(() -> new RuntimeException("Source account not found"));
        if (account.getBalance().compareTo(amount) < 0)
            throw new RuntimeException("Insufficient balance");
        account.setBalance(account.getBalance().subtract(amount));
        accountRepo.save(account);
    }

    @Transactional
    public void transferCredit(Long accountId, BigDecimal amount) {
        Account account = accountRepo.findByIdWithLock(accountId)
                .orElseThrow(() -> new RuntimeException("Destination account not found"));
        account.setBalance(account.getBalance().add(amount));
        accountRepo.save(account);
    }
}