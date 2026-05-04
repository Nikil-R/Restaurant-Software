package com.restaurant.pos.RequestDto;

public class JwtResponse {
    private String token;
    private String name;
    private String role;
    private String avatarUrl;

    // Default Constructor (For Jackson)
    public JwtResponse() {
        super();
    }

    // Constructor with all fields
    public JwtResponse(String token, String name, String role, String avatarUrl) {
        this.token = token;
        this.name = name;
        this.role = role;
        this.avatarUrl = avatarUrl;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }
}
