package com.restaurant.pos.CustomException;

public class FoodItemMissingFieldException extends RuntimeException {

	public FoodItemMissingFieldException(String message) {
		super(message);
	}

}
