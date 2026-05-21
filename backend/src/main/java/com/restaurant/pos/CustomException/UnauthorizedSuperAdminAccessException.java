package com.restaurant.pos.CustomException;

public class UnauthorizedSuperAdminAccessException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    public UnauthorizedSuperAdminAccessException(String message) {
        super(message);
    }
}
