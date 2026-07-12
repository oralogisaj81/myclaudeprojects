package com.shopease.backend.repository;

import com.shopease.backend.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, String> {

    List<Order> findByCustomer_IdOrderByCreatedAtDesc(String customerId);
}
