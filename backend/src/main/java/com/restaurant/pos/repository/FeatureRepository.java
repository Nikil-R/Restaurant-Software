package com.restaurant.pos.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.restaurant.pos.entity.Feature;

@Repository
public interface FeatureRepository extends JpaRepository<Feature, Integer> {

	Optional<Feature> findByCode(String code);

	boolean existsByCode(String code);

	List<Feature> findByIsActiveTrue();

}
