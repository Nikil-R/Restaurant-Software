package com.restaurant.pos.RequestDto;

import java.util.List;

public class FeatureRequestDto {

	private Long id;
	private String name;
	private String code;
	private String description;
	private Boolean isActive = true;
	private List<Integer> subscriptionIDs;

	// Getter and Setter
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getCode() {
		return code;
	}

	public void setCode(String code) {
		this.code = code;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public List<Integer> getSubscriptionIDs() {
		return subscriptionIDs;
	}

	public void setSubscriptionIDs(List<Integer> subscriptionIDs) {
		this.subscriptionIDs = subscriptionIDs;
	}

}
