package com.restaurant.pos.RequestDto;

import com.restaurant.pos.Enum.Role;

import jakarta.persistence.Column;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class SignupRequestDto { //SignupRequest as SignupRequestDto

	@NotBlank(message = "Name is required")
	@Size(max = 100, message = "Name must not exceed 100 characters")
	private String name;
	
	@NotBlank(message = "Email is required")
	@Pattern(regexp = "^[A-Za-z0-9._%+-]+@gmail\\.com$", message = "Email must be a valid @gmail.com address")
	@Column(unique = true)
	private String email;

	@NotBlank(message = "Phone is required")
	@Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits")
	private String phone;

	@NotNull(message = "Role is required")
	private Role role;

	@NotBlank(message = "Password is required")
	@Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,20}$", message = "Password must be 8–20 characters and include uppercase, lowercase, number, and special character")
	private String password; // Stored as BCrypt hash

	// Getters and Setters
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

	public String getPhone() {
		return phone;
	}

	public void setPhone(String phone) {
		this.phone = phone;
	}

	public Role getRole() {
		return role;
	}

	public void setRole(Role role) {
		this.role = role;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}

	public SignupRequestDto() {
		super();
		// TODO Auto-generated constructor stub
	}

	public SignupRequestDto(
			@NotBlank(message = "Name is required") @Size(max = 100, message = "Name must not exceed 100 characters") String name,
			@NotBlank(message = "Email is required") @Pattern(regexp = "^[A-Za-z0-9._%+-]+@gmail\\.com$", message = "Email must be a valid @gmail.com address") String email,
			@NotBlank(message = "Phone is required") @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits") String phone,
			@NotNull(message = "Role is required") Role role,
			@NotBlank(message = "Password is required") @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,20}$", message = "Password must be 8–20 characters and include uppercase, lowercase, number, and special character") String password) {
		super();
		this.name = name;
		this.email = email;
		this.phone = phone;
		this.role = role;
		this.password = password;
	}

	@Override
	public String toString() {
		return "SignupRequest [name=" + name + ", email=" + email + ", phone=" + phone + ", role=" + role
				+ ", password=" + password + "]";
	}

}
