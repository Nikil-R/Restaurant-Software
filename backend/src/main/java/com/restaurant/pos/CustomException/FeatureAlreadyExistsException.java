package com.restaurant.pos.CustomException;

public class FeatureAlreadyExistsException extends RuntimeException {

	public FeatureAlreadyExistsException(String message) {
		super(message);
	}

}
