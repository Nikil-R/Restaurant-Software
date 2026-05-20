package com.restaurant.pos.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.restaurant.pos.Enum.SubscriptionStatus;
import com.restaurant.pos.entity.TenantSubscription;

@Repository
public interface TenantSubscriptionRepository extends JpaRepository<TenantSubscription, Integer> {

	List<TenantSubscription> findByTenantTenantId(Integer tenantId);

	Optional<TenantSubscription> findByTenantTenantIdAndIsActiveTrue(Integer tenantId);

	List<TenantSubscription> findByStatus(SubscriptionStatus status);

	List<TenantSubscription> findByIsActiveTrueAndIsPartiallyPaidTrue();

	List<TenantSubscription> findByIsActiveTrue();

}
