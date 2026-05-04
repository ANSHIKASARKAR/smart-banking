package com.banking.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;

@Getter
@Setter
public class MoneyRequest {
    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;
    private String description;
    private String idempotencyKey;
}