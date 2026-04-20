package com.restaurant.pos.CustomException;

public class StaffPhoneNumberAlreadyExistsException extends RuntimeException {

	public StaffPhoneNumberAlreadyExistsException(String message) {
		super(message);
	}
}
