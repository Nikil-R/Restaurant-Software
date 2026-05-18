package com.restaurant.pos.RequestDto;

import java.math.BigDecimal;
import java.util.List;

public class SubscriptionRequestDto {

	private String name;
	private String description;
	private BigDecimal price;
	private Integer durationDays;
	private Integer maxUsers;
	private Integer maxBranches;
	private Integer trialDays;
	private Boolean isActive = true;
	private List<Integer> featureIds;

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public BigDecimal getPrice() {
		return price;
	}

	public void setPrice(BigDecimal price) {
		this.price = price;
	}

	public Integer getDurationDays() {
		return durationDays;
	}

	public void setDurationDays(Integer durationDays) {
		this.durationDays = durationDays;
	}

	public Integer getMaxUsers() {
		return maxUsers;
	}

	public void setMaxUsers(Integer maxUsers) {
		this.maxUsers = maxUsers;
	}

	public Integer getMaxBranches() {
		return maxBranches;
	}

	public void setMaxBranches(Integer maxBranches) {
		this.maxBranches = maxBranches;
	}

	public Integer getTrialDays() {
		return trialDays;
	}

	public void setTrialDays(Integer trialDays) {
		this.trialDays = trialDays;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public List<Integer> getFeatureIds() {
		return featureIds;
	}

	public void setFeatureIds(List<Integer> featureIds) {
		this.featureIds = featureIds;
	}

}
