package com.banking.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;

@Getter
@Setter
public class TransferRequest {
    @NotNull
    private Long sourceAccountId;

    @NotNull
    private Long destinationAccountId;

    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;

    private String description;

    @NotBlank
    private String idempotencyKey;
}