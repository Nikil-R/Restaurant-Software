package com.restaurant.pos.CustomException;

public class StaffNotFoundException extends RuntimeException {

	public StaffNotFoundException(String message) {
		super(message);
	}
}
