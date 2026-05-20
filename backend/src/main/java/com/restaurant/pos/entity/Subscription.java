package com.restaurant.pos.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.restaurant.pos.Enum.PlanType;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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

	@Column(name = "tagline", columnDefinition = "TEXT")
	private String tagLine;

	@Column(nullable = false, precision = 10, scale = 2)
	private BigDecimal price;

	@Column(name = "count_no", nullable = false)
	private Integer countNo;

	@Enumerated(EnumType.STRING)
	@Column(name = "plan_type", nullable = false)
	private PlanType planType;

	@Column(name = "is_trial")
	private Boolean isTrial = false;

	// Is this plan available in market for people to buy.
	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(name = "is_deleted")
	private Boolean isDeleted = false;

	@Column(nullable = false, updatable = false)
	private LocalDateTime created_at;

	@Column(nullable = false)
	private LocalDateTime updated_at;
	
	// OneToMany → SubscriptionFeature
	@OneToMany(mappedBy = "subscription", cascade = CascadeType.ALL, orphanRemoval = true)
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

	public String getTagLine() {
		return tagLine;
	}

	public void setTagLine(String tagLine) {
		this.tagLine = tagLine;
	}

	public BigDecimal getPrice() {
		return price;
	}

	public void setPrice(BigDecimal price) {
		this.price = price;
	}

	public Integer getCountNo() {
		return countNo;
	}

	public void setCountNo(Integer countNo) {
		this.countNo = countNo;
	}

	public PlanType getPlanType() {
		return planType;
	}

	public void setPlanType(PlanType planType) {
		this.planType = planType;
	}

	public Boolean getIsTrial() {
		return isTrial;
	}

	public void setIsTrial(Boolean isTrial) {
		this.isTrial = isTrial;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public Boolean getIsDeleted() {
		return isDeleted;
	}

	public void setIsDeleted(Boolean isDeleted) {
		this.isDeleted = isDeleted;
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
