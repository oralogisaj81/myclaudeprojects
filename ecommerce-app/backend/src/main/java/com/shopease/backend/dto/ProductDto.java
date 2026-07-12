package com.shopease.backend.dto;

import com.shopease.backend.model.Product;

import java.math.BigDecimal;

public record ProductDto(
        String id,
        String name,
        String category,
        BigDecimal price,
        Double rating,
        Integer stock,
        String color,
        String emoji,
        String description
) {
    public static ProductDto from(Product product) {
        return new ProductDto(
                product.getId(),
                product.getName(),
                product.getCategory(),
                product.getPrice(),
                product.getRating(),
                product.getStock(),
                product.getColor(),
                product.getEmoji(),
                product.getDescription()
        );
    }
}
