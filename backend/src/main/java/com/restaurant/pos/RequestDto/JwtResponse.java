package com.restaurant.pos.RequestDto;

public class JwtResponse {
    private String token;
    private String type = "Bearer";
    private Integer id;
    private String name;
    private String email;

    // Default Constructor (For Jackson)
    public JwtResponse() {
        super();
    }

    // Constructor with token and user details
    public JwtResponse(String accessToken, Integer id, String name, String email) {
        this.token = accessToken;
        this.id = id;
        this.name = name;
        this.email = email;
    }

    // Constructor for all fields
    public JwtResponse(String token, String type, Integer id, String name, String email) {
        super();
        this.token = token;
        this.type = type;
        this.id = id;
        this.name = name;
        this.email = email;
    }

    // add manual Getters and Setters
    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
