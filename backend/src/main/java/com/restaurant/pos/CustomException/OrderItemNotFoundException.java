package com.restaurant.pos.CustomException;

public class OrderItemNotFoundException extends RuntimeException {

	public OrderItemNotFoundException(String message) {
		super(message);
	}
	
	
}
