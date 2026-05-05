package com.restaurant.pos.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.restaurant.pos.entity.Staff;

public interface StaffRepository extends JpaRepository<Staff, Integer> {

	Boolean existsByEmail(String email);
	Boolean existsByPhoneNumber(String phoneNumber);

	Optional<Staff> findByStaffIdAndIsActiveTrue(Integer staffId);

	Optional<Staff> findByEmailOrPhoneNumber(String email, String phoneNumber);

	@EntityGraph(attributePaths = {"lisOfShift"})
	List<Staff> findAllByIsActiveTrue();
}
