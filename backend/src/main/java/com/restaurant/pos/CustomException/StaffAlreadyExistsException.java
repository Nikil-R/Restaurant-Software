package com.restaurant.pos.CustomException;

public class StaffAlreadyExistsException extends RuntimeException {

	public StaffAlreadyExistsException(String message) {
		super(message);
	}
}
