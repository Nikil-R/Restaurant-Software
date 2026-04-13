package com.restaurant.pos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.restaurant.pos.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Integer> {
	boolean existsByDisplayOrder(Integer displayOrder); // checks DB
}
