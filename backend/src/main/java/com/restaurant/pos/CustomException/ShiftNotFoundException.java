package com.restaurant.pos.CustomException;

public class ShiftNotFoundException extends RuntimeException {

	public ShiftNotFoundException(String message) {
		super(message);
	}
}
