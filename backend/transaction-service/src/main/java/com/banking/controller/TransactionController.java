package com.banking.controller;

import com.banking.dto.TransferRequest;
import com.banking.service.TransactionService;

import jakarta.transaction.Transaction;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService txService;

    @PostMapping("/transfer")
    public ResponseEntity<com.banking.model.Transaction> transfer(@Valid @RequestBody TransferRequest req) {
        return ResponseEntity.ok(txService.transfer(req));
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<Page<com.banking.model.Transaction>> getByAccount(
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(txService.getAccountTransactions(accountId, page, size));
    }

    @GetMapping
    public ResponseEntity<Page<com.banking.model.Transaction>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(txService.getAllTransactions(page, size));
    }
}