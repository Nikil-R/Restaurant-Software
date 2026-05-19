package com.restaurant.pos.Enum;

public enum TenantStatus {

	PENDING,    // Awaiting verification/approval
	ACTIVE,     // Restaurant is live and operational
	SUSPENDED,  // Temporarily disabled by SuperAdmin
	CANCELLED,  // Permanently deactivated
	OVERDUE     // Subscription payment overdue

}
