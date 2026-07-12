package com.shopease.backend.dto;

import com.shopease.backend.model.Order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderDto(
        String id,
        List<OrderItemDto> items,
        BigDecimal subtotal,
        BigDecimal shipping,
        BigDecimal tax,
        BigDecimal total,
        ShippingAddressDto shippingAddress,
        String status,
        Instant createdAt
) {
    public static OrderDto from(Order order) {
        return new OrderDto(
                order.getId(),
                order.getItems().stream().map(OrderItemDto::from).toList(),
                order.getSubtotal(),
                order.getShipping(),
                order.getTax(),
                order.getTotal(),
                ShippingAddressDto.from(order.getShippingAddress()),
                order.getStatus(),
                order.getCreatedAt()
        );
    }
}
