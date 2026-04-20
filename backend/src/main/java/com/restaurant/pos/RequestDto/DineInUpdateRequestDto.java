package com.restaurant.pos.RequestDto;

public class DineInUpdateRequestDto {

	private String name;

	private Boolean is_active;

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public Boolean getIs_active() {
		return is_active;
	}

	public void setIs_active(Boolean is_active) {
		this.is_active = is_active;
	}

}
