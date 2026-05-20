package com.restaurant.pos.Enum;

public enum SubscriptionStatus {

	ACTIVE,     // Subscription is currently in effect
	EXPIRED,    // Subscription period has ended
	CANCELLED,  // Subscription was manually cancelled
	OVERDUE     // Subscription has an unpaid balance after the due date

}
