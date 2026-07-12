package com.shopease.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record PlaceOrderRequest(
        @NotEmpty @Valid List<OrderItemRequest> items,
        @Valid ShippingAddressDto shippingAddress
) {
    public record OrderItemRequest(
            @NotBlank String productId,
            @jakarta.validation.constraints.Min(1) int quantity
    ) {
    }
}
