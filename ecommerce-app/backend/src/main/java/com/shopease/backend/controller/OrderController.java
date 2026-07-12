package com.shopease.backend.controller;

import com.shopease.backend.config.ApiException;
import com.shopease.backend.dto.OrderDto;
import com.shopease.backend.dto.PlaceOrderRequest;
import com.shopease.backend.model.Order;
import com.shopease.backend.model.OrderItem;
import com.shopease.backend.model.Product;
import com.shopease.backend.repository.OrderRepository;
import com.shopease.backend.repository.ProductRepository;
import com.shopease.backend.repository.UserRepository;
import com.shopease.backend.security.AppUserDetails;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private static final BigDecimal TAX_RATE = new BigDecimal("0.08");
    private static final BigDecimal SHIPPING_FLAT = new BigDecimal("5.99");
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("75");

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderController(OrderRepository orderRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<OrderDto> getMyOrders(@AuthenticationPrincipal AppUserDetails principal) {
        return orderRepository.findByCustomer_IdOrderByCreatedAtDesc(principal.getId()).stream().map(OrderDto::from).toList();
    }

    @GetMapping("/{id}")
    public OrderDto getOrder(@PathVariable String id, @AuthenticationPrincipal AppUserDetails principal) {
        Order order = orderRepository.findById(id)
                .filter(o -> o.getCustomer().getId().equals(principal.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        return OrderDto.from(order);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<OrderDto> placeOrder(@Valid @RequestBody PlaceOrderRequest request, @AuthenticationPrincipal AppUserDetails principal) {
        BigDecimal subtotal = BigDecimal.ZERO;

        // Look up and lock in current prices/stock before creating anything.
        record Line(Product product, int quantity, BigDecimal lineTotal) {
        }
        List<Line> lines = request.items().stream().map(item -> {
            Product product = productRepository.findById(item.productId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found: " + item.productId()));
            if (product.getStock() < item.quantity()) {
                throw new ApiException(HttpStatus.CONFLICT, "\"" + product.getName() + "\" only has " + product.getStock() + " left in stock.");
            }
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(item.quantity()));
            return new Line(product, item.quantity(), lineTotal);
        }).toList();

        for (Line line : lines) {
            subtotal = subtotal.add(line.lineTotal());
        }
        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);

        BigDecimal shipping = subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0 ? BigDecimal.ZERO : SHIPPING_FLAT;
        BigDecimal tax = subtotal.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(shipping).add(tax);

        Order order = new Order(
                "ord_" + UUID.randomUUID(),
                userRepository.getReferenceById(principal.getId()),
                subtotal,
                shipping,
                tax,
                total,
                request.shippingAddress().toEntity()
        );

        for (Line line : lines) {
            order.addItem(new OrderItem(order, line.product().getId(), line.product().getName(), line.product().getPrice(), line.quantity(), line.lineTotal()));
            line.product().setStock(line.product().getStock() - line.quantity());
        }

        orderRepository.save(order);

        return ResponseEntity.status(HttpStatus.CREATED).body(OrderDto.from(order));
    }

    @PatchMapping("/{id}/cancel")
    @Transactional
    public OrderDto cancelOrder(@PathVariable String id, @AuthenticationPrincipal AppUserDetails principal) {
        Order order = orderRepository.findById(id)
                .filter(o -> o.getCustomer().getId().equals(principal.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        if (!"cancelled".equals(order.getStatus())) {
            for (OrderItem item : order.getItems()) {
                productRepository.findById(item.getProductId())
                        .ifPresent(product -> product.setStock(product.getStock() + item.getQuantity()));
            }
            order.setStatus("cancelled");
        }

        return OrderDto.from(order);
    }
}
