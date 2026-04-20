package com.restaurant.pos.CustomException;

public class CategoryHasFoodItemsException extends RuntimeException {
    
	public CategoryHasFoodItemsException(String message) {
        super(message);
    }
}
