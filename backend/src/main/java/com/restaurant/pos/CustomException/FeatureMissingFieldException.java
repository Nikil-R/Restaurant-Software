package com.restaurant.pos.CustomException;

public class FeatureMissingFieldException extends RuntimeException {
    public FeatureMissingFieldException(String message) {
        super(message);
    }
}
