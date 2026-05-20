package com.restaurant.pos.CustomException;

public class SubscriptionMissingFieldException extends RuntimeException {
    public SubscriptionMissingFieldException(String message) {
        super(message);
    }
}
