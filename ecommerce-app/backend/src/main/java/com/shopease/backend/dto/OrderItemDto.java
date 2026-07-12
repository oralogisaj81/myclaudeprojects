package com.shopease.backend.dto;

import com.shopease.backend.model.OrderItem;

import java.math.BigDecimal;

public record OrderItemDto(
        String productId,
        String name,
        BigDecimal price,
        Integer quantity,
        BigDecimal lineTotal
) {
    public static OrderItemDto from(OrderItem item) {
        return new OrderItemDto(item.getProductId(), item.getName(), item.getPrice(), item.getQuantity(), item.getLineTotal());
    }
}
