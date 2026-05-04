package com.banking.controller;

import com.banking.dto.*;
import com.banking.model.Account;
import com.banking.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping
    public ResponseEntity<Account> create(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CreateAccountRequest req) {
        Long userId = extractUserId(userDetails);
        return ResponseEntity.ok(accountService.createAccount(userId, req));
    }

    @GetMapping
    public ResponseEntity<List<Account>> getAll(@AuthenticationPrincipal UserDetails userDetails) {
        Long userId = extractUserId(userDetails);
        return ResponseEntity.ok(accountService.getUserAccounts(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Account> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getAccount(id));
    }

    @PostMapping("/{id}/deposit")
    public ResponseEntity<Account> deposit(@PathVariable Long id, @Valid @RequestBody MoneyRequest req) {
        return ResponseEntity.ok(accountService.deposit(id, req));
    }

    @PostMapping("/{id}/withdraw")
    public ResponseEntity<Account> withdraw(@PathVariable Long id, @Valid @RequestBody MoneyRequest req) {
        return ResponseEntity.ok(accountService.withdraw(id, req));
    }

    @PostMapping("/{id}/transfer-debit")
    public ResponseEntity<?> transferDebit(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        java.math.BigDecimal amount = new java.math.BigDecimal(body.get("amount").toString());
        accountService.transferDebit(id, amount);
        return ResponseEntity.ok(Map.of("status", "debited"));
    }

    @PostMapping("/{id}/transfer-credit")
    public ResponseEntity<?> transferCredit(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        java.math.BigDecimal amount = new java.math.BigDecimal(body.get("amount").toString());
        accountService.transferCredit(id, amount);
        return ResponseEntity.ok(Map.of("status", "credited"));
    }

    private Long extractUserId(UserDetails userDetails) {
        // In a real system, parse user ID from JWT or fetch from user service
        // Here we use username (email) as a proxy — simplified
        return 1L;
    }
}