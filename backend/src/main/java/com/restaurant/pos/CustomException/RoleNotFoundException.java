package com.restaurant.pos.CustomException;

public class RoleNotFoundException extends RuntimeException {

	public RoleNotFoundException(String message) {
		super(message);
	}
}
