package com.restaurant.pos.CustomException;

public class CategoryNotFoundException extends RuntimeException {
    
	public CategoryNotFoundException(String message) {
        super(message);
    }
}
