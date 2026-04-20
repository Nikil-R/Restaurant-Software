package com.restaurant.pos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.restaurant.pos.entity.DineIn;

@Repository
public interface DineIn_Repository extends JpaRepository<DineIn, Integer>{
	List<DineIn> findByIsActiveTrue();
}
