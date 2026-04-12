package com.restaurant.pos.CustomException;

public class FoodItemAlreadyExistsException extends RuntimeException {
    
	public FoodItemAlreadyExistsException(String message) {
        super(message);
    }
}
