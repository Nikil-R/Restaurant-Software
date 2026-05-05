package com.restaurant.pos.security;

import java.util.Collection;
import java.util.List;
import java.util.Objects;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.restaurant.pos.entity.SignUpUser;
import com.restaurant.pos.entity.Staff;

public class UserDetailsImpl implements UserDetails {
	private static final long serialVersionUID = 1L;

	private Integer id;
	private String name;
	private String email;
	@JsonIgnore
	private String password;
	private GrantedAuthority authority;
	private String userType;

	//Because we have 2 different user types in my system:for SignUpUser normalUser, &Staff staffLogin
	public static UserDetailsImpl build(SignUpUser user) {
		GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());

		return new UserDetailsImpl(user.getId(), user.getName(), user.getEmail(), user.getPassword(), authority,
				"USER");
	}

	public static UserDetailsImpl build(Staff staff) {
		GrantedAuthority authority = new SimpleGrantedAuthority("ROLE_" + staff.getRole().name());

		return new UserDetailsImpl(staff.getStaffId(), staff.getName(), staff.getEmail(), staff.getPassword(),
				authority, "STAFF");
	}

	public UserDetailsImpl() {
		super();
	}

	public UserDetailsImpl(Integer id, String name, String email, String password, GrantedAuthority authority,
			String userType) {
		super();
		this.id = id;
		this.name = name;
		this.email = email;
		this.password = password;
		this.authority = authority;
		this.userType = userType;
	}

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return List.of(authority);
	}

	@Override
	public String getPassword() {
		return password;
	}

	@Override
	public String getUsername() {
		return email;
	}

	@Override
	public boolean isAccountNonExpired() {
		return true;
	}

	@Override
	public boolean isAccountNonLocked() {
		return true;
	}

	@Override
	public boolean isCredentialsNonExpired() {
		return true;
	}

	@Override
	public boolean isEnabled() {
		return true;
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

	public GrantedAuthority getAuthority() {
		return authority;
	}

	public void setAuthority(GrantedAuthority authority) {
		this.authority = authority;
	}

	public static long getSerialversionuid() {
		return serialVersionUID;
	}

	public void setPassword(String password) {
		this.password = password;
	}

	public String getUserType() {
		return userType;
	}

	public void setUserType(String userType) {
		this.userType = userType;
	}

	@Override
	public boolean equals(Object o) {
		if (this == o)
			return true;
		if (o == null || getClass() != o.getClass())
			return false;
		UserDetailsImpl user = (UserDetailsImpl) o;
		return Objects.equals(id, user.id);
	}
}
