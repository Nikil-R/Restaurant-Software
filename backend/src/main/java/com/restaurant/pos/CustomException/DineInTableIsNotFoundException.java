package com.restaurant.pos.CustomException;

public class DineInTableIsNotFoundException extends RuntimeException {

	public DineInTableIsNotFoundException(String message) {
		super(message);
	}

}
