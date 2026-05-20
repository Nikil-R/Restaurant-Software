package com.restaurant.pos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.restaurant.pos.entity.FoodItemVariant;

public interface FoodItemVariantRepository extends JpaRepository<FoodItemVariant, Integer> {
}
