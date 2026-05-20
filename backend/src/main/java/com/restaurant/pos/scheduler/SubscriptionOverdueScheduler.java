package com.restaurant.pos.scheduler;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.restaurant.pos.Enum.TenantStatus;
import com.restaurant.pos.Enum.SubscriptionStatus;
import com.restaurant.pos.entity.Tenant;
import com.restaurant.pos.entity.TenantSubscription;
import com.restaurant.pos.repository.TenantRepository;
import com.restaurant.pos.repository.TenantSubscriptionRepository;

@Component
public class SubscriptionOverdueScheduler {

	private final TenantSubscriptionRepository tenantSubscriptionRepo;
	private final TenantRepository tenantRepo;

	@Autowired
	public SubscriptionOverdueScheduler(TenantSubscriptionRepository tenantSubscriptionRepo, TenantRepository tenantRepo) {
		this.tenantSubscriptionRepo = tenantSubscriptionRepo;
		this.tenantRepo = tenantRepo;
	}

	@Scheduled(cron = "0 0 0 * * ?") // Runs every day at midnight
	public void checkOverdueAndExpiredSubscriptions() {
		System.out.println("Scheduler Run: Checking for overdue and expired subscriptions...");
		List<TenantSubscription> activeSubs = tenantSubscriptionRepo.findByIsActiveTrue();
		if (activeSubs == null || activeSubs.isEmpty()) {
			return;
		}

		LocalDate today = LocalDate.now();
		for (TenantSubscription sub : activeSubs) {
			Tenant tenant = sub.getTenant();
			if (tenant == null) {
				continue;
			}

			// 1. Expiration check: if today > endDate, set EXPIRED
			if (sub.getEndDate() != null && today.isAfter(sub.getEndDate())) {
				System.out.println("Updating Tenant: " + tenant.getRestaurantName() + " to SUSPENDED due to expired subscription.");
				sub.setStatus(SubscriptionStatus.EXPIRED);
				sub.setIsActive(false);
				tenant.setStatus(TenantStatus.SUSPENDED);
				
				// Save updates
				tenantSubscriptionRepo.save(sub);
				tenantRepo.save(tenant);
				continue; // Skip overdue check since subscription is now inactive/expired
			}

			// 2. Overdue check: if partially paid and today > balanceDueDate, set OVERDUE
			if (Boolean.TRUE.equals(sub.getIsPartiallyPaid()) && sub.getBalanceDueDate() != null && today.isAfter(sub.getBalanceDueDate())) {
				boolean updated = false;
				if (!SubscriptionStatus.OVERDUE.equals(sub.getStatus())) {
					sub.setStatus(SubscriptionStatus.OVERDUE);
					updated = true;
				}
				if (!TenantStatus.OVERDUE.equals(tenant.getStatus())) {
					System.out.println("Updating Tenant: " + tenant.getRestaurantName() + " to OVERDUE due to unpaid subscription balance.");
					tenant.setStatus(TenantStatus.OVERDUE);
					updated = true;
				}
				if (updated) {
					tenantSubscriptionRepo.save(sub);
					tenantRepo.save(tenant);
				}
			}
		}
	}
}
