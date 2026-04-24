package com.restaurant.pos.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.restaurant.pos.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Integer> {
	boolean existsByDisplayOrder(Integer displayOrder); // checks DB
	
	List<Category> findByIsActiveTrueOrIsActiveIsNull();
}
