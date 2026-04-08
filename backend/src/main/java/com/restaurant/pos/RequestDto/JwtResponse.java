package com.restaurant.pos.RequestDto;

public class JwtResponse {
    private String token;

    // Default Constructor (For Jackson)
    public JwtResponse() {
        super();
    }

    // Constructor with token
    public JwtResponse(String token) {
        this.token = token;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
