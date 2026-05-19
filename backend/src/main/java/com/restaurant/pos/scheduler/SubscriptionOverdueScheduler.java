package com.restaurant.pos.scheduler;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.restaurant.pos.Enum.TenantStatus;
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
	public void checkOverdueSubscriptions() {
		System.out.println("Scheduler Run: Checking for overdue subscriptions...");
		List<TenantSubscription> activePartialSubs = tenantSubscriptionRepo.findByIsActiveTrueAndIsPartiallyPaidTrue();
		if (activePartialSubs == null || activePartialSubs.isEmpty()) {
			return;
		}

		LocalDate today = LocalDate.now();
		for (TenantSubscription sub : activePartialSubs) {
			if (sub.getBalanceDueDate() != null && today.isAfter(sub.getBalanceDueDate())) {
				Tenant tenant = sub.getTenant();
				if (tenant != null && !TenantStatus.OVERDUE.equals(tenant.getStatus())) {
					System.out.println("Updating Tenant: " + tenant.getRestaurantName() + " to OVERDUE due to unpaid subscription balance.");
					tenant.setStatus(TenantStatus.OVERDUE);
					tenantRepo.save(tenant);
				}
			}
		}
	}
}
