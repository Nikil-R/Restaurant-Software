package com.restaurant.pos.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.restaurant.pos.entity.Subscription;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Integer> {

	List<Subscription> findByIsActiveTrue();

	List<Subscription> findByIsDeletedFalse();

	List<Subscription> findByIsActiveTrueAndIsDeletedFalse();

	boolean existsByName(String name);

}
