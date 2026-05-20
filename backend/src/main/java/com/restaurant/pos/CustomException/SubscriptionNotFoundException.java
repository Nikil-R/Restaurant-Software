package com.restaurant.pos.CustomException;

public class SubscriptionNotFoundException extends RuntimeException {

	public SubscriptionNotFoundException(String message) {
		super(message);
	}

}
