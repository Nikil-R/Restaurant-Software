package com.restaurant.pos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.restaurant.pos.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Integer> {

}
