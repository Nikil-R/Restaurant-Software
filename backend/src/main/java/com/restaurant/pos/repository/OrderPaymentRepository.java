package com.restaurant.pos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.restaurant.pos.entity.OrderPayment;

public interface OrderPaymentRepository extends JpaRepository<OrderPayment, Integer> {
}
