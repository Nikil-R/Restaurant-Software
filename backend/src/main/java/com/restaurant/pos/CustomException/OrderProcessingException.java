package com.restaurant.pos.CustomException;

public class OrderProcessingException extends RuntimeException {
	private static final long serialVersionUID = 1L;

	public OrderProcessingException(String message) {
		super(message);
	}
}
