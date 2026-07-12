package com.shopease.backend.config;

import com.shopease.backend.model.Product;
import com.shopease.backend.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            return;
        }

        List<Product> products = List.of(
                new Product("p1", "Wireless Noise-Cancelling Headphones", "Electronics", new BigDecimal("179.99"), 4.7, 24, "#2f6fed", "🎧", "Over-ear headphones with active noise cancellation and 30-hour battery life."),
                new Product("p2", "Smart Fitness Watch", "Electronics", new BigDecimal("129.50"), 4.4, 15, "#2ba86f", "⌚", "Tracks heart rate, sleep, and workouts with a 7-day battery life."),
                new Product("p3", "Mechanical Keyboard", "Electronics", new BigDecimal("89.00"), 4.6, 40, "#8e6de0", "⌨️", "Compact 75% layout with hot-swappable switches and RGB backlight."),
                new Product("p4", "The Midnight Library", "Books", new BigDecimal("14.99"), 4.8, 60, "#e0a72e", "📖", "A novel about the choices that go into a life well lived."),
                new Product("p5", "Atomic Habits", "Books", new BigDecimal("16.49"), 4.9, 55, "#c9622e", "📚", "An easy and proven way to build good habits and break bad ones."),
                new Product("p6", "Men's Classic Fit Denim Jacket", "Clothing", new BigDecimal("64.00"), 4.3, 32, "#5b8def", "🧥", "A timeless denim jacket with a comfortable classic fit."),
                new Product("p7", "Running Shoes", "Clothing", new BigDecimal("95.00"), 4.5, 28, "#e0729a", "👟", "Lightweight running shoes with responsive cushioning."),
                new Product("p8", "Ceramic Coffee Mug Set (4-Pack)", "Home", new BigDecimal("32.99"), 4.6, 45, "#d13b6b", "☕", "Set of four 12oz ceramic mugs, microwave and dishwasher safe."),
                new Product("p9", "Aromatherapy Diffuser", "Home", new BigDecimal("27.50"), 4.2, 38, "#2eb5c9", "🕯️", "Ultrasonic essential oil diffuser with color-changing LED light."),
                new Product("p10", "Cast Iron Skillet", "Home", new BigDecimal("42.00"), 4.8, 20, "#4caf7d", "🍳", "Pre-seasoned 12-inch cast iron skillet for stovetop or oven."),
                new Product("p11", "Yoga Mat", "Sports", new BigDecimal("24.99"), 4.5, 50, "#e0729a", "🧘", "Non-slip 6mm thick yoga mat with carrying strap."),
                new Product("p12", "Adjustable Dumbbell Set", "Sports", new BigDecimal("149.00"), 4.7, 0, "#8e6de0", "🏋️", "Space-saving adjustable dumbbells, 5-50 lbs per hand.")
        );

        productRepository.saveAll(products);
    }
}
