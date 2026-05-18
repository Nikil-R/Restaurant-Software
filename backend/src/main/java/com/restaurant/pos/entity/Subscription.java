package com.restaurant.pos.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;

@Entity
public class Subscription {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(nullable = false, length = 100)
	private String name;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(nullable = false, precision = 10, scale = 2)
	private BigDecimal price;

	@Column(name = "duration_days", nullable = false)
	private Integer durationDays;

	@Column(name = "max_users", nullable = false)
	private Integer maxUsers;

	@Column(name = "max_branches", nullable = false)
	private Integer maxBranches;

	@Column(name = "trial_days")
	private Integer trialDays;

//	Is this plan is avaible in market for people to buy.
	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(nullable = false, updatable = false)
	private LocalDateTime created_at;

	@Column(nullable = false)
	private LocalDateTime updated_at;
	
	// OneToMany → PlanFeature
	@OneToMany(mappedBy = "subscription", cascade = CascadeType.ALL)
	@JsonManagedReference(value = "plan-planFeature")
	private List<SubscriptionFeature> subscriptionFeature;

	// OneToMany → TenantSubscription
	@OneToMany(mappedBy = "subscription", cascade = CascadeType.ALL)
	@JsonManagedReference(value = "plan-tenantSubscription")
	private List<TenantSubscription> tenantSubscriptions;

	@PrePersist
	public void onCreate() {
		this.created_at = LocalDateTime.now();
		this.updated_at = LocalDateTime.now();
	}

	@PreUpdate
	public void onUpdate() {
		this.updated_at = LocalDateTime.now();
	}

	// Getters and Setters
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

	public LocalDateTime getCreated_at() {
		return created_at;
	}

	public void setCreated_at(LocalDateTime created_at) {
		this.created_at = created_at;
	}

	public LocalDateTime getUpdated_at() {
		return updated_at;
	}

	public void setUpdated_at(LocalDateTime updated_at) {
		this.updated_at = updated_at;
	}

	public List<SubscriptionFeature> getSubscriptionFeature() {
		return subscriptionFeature;
	}

	public void setSubscriptionFeature(List<SubscriptionFeature> subscriptionFeature) {
		this.subscriptionFeature = subscriptionFeature;
	}

	public List<TenantSubscription> getTenantSubscriptions() {
		return tenantSubscriptions;
	}

	public void setTenantSubscriptions(List<TenantSubscription> tenantSubscriptions) {
		this.tenantSubscriptions = tenantSubscriptions;
	}

}
