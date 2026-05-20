package com.restaurant.pos.CustomException;

public class SubscriptionAlreadyExistsException extends RuntimeException {

	public SubscriptionAlreadyExistsException(String message) {
		super(message);
	}

}
