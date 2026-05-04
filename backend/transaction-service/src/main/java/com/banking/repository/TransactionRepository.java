package com.banking.repository;

import com.banking.model.Transaction;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByIdempotencyKey(String key);

    Page<Transaction> findBySourceAccountIdOrDestinationAccountIdOrderByCreatedAtDesc(
            Long sourceId, Long destId, Pageable pageable);

    @Query("""
        SELECT t FROM Transaction t
        WHERE (t.sourceAccountId = :accountId OR t.destinationAccountId = :accountId)
        ORDER BY t.createdAt DESC
    """)
    Page<Transaction> findByAccountId(@Param("accountId") Long accountId, Pageable pageable);

    // Fraud detection: count recent transfers from a source account
    @Query("""
        SELECT COUNT(t) FROM Transaction t
        WHERE t.sourceAccountId = :accountId
        AND t.type = 'TRANSFER_OUT'
        AND t.createdAt >= :since
    """)
    long countRecentTransfers(@Param("accountId") Long accountId,
                               @Param("since") LocalDateTime since);

    List<Transaction> findByFlaggedTrueOrderByCreatedAtDesc();
}