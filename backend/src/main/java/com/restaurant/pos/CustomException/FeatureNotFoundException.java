package com.restaurant.pos.CustomException;

public class FeatureNotFoundException extends RuntimeException {

	public FeatureNotFoundException(String message) {
		super(message);
	}
}
