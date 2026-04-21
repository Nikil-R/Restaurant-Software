package com.restaurant.pos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.restaurant.pos.entity.FoodItem;

import java.util.List;

public interface FoodItemRepository extends JpaRepository<FoodItem, Integer> {
//	String findBySku();

	List<FoodItem> findByIsActiveTrueOrIsActiveIsNull();
}
