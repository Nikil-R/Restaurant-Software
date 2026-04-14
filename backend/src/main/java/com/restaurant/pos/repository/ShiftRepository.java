package com.restaurant.pos.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.restaurant.pos.entity.Shift;

public interface ShiftRepository extends JpaRepository<Shift, Integer> {

	List<Shift> findAllByIsActiveTrue();
}
