package com.restaurant.pos.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.restaurant.pos.entity.SubscriptionFeature;

@Repository
public interface SubscriptionFeatureRepo extends JpaRepository<SubscriptionFeature, Integer> {

	List<SubscriptionFeature> findBySubscriptionId(Integer planId);

	List<SubscriptionFeature> findByFeatureId(Integer featureId);

	boolean existsBySubscriptionIdAndFeatureId(Integer planId, Integer featureId);

}
