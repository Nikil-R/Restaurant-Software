package com.restaurant.pos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.restaurant.pos.entity.DineIn;

@Repository
public interface DineIn_Repository extends JpaRepository<DineIn, Integer>{

}
