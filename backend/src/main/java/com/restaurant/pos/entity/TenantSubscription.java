package com.restaurant.pos.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.restaurant.pos.Enum.SubscriptionStatus;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;

@Entity
public class TenantSubscription {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer tenantSubId;

	// ManyToOne → Tenant
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "tenant_id", nullable = false)
	@JsonBackReference(value = "tenant-tenantSubscription")
	private Tenant tenant;

	// ManyToOne → Subscription
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "plan_id", nullable = false)
	@JsonBackReference(value = "plan-tenantSubscription")
	private Subscription subscription;

	// OneToMany → SaPayment
	@OneToMany(mappedBy = "tenantSubscription", cascade = CascadeType.ALL)
	@JsonManagedReference(value = "subscription-payment")
	private List<SaPayment> payments;
	
	@Column(name = "start_date", nullable = false)
	private LocalDate startDate;

	@Column(name = "end_date", nullable = false)
	private LocalDate endDate;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private SubscriptionStatus status;

	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(name = "balance_due_date")
	private LocalDate balanceDueDate;

	@Column(name = "is_partially_paid")
	private Boolean isPartiallyPaid = false;

	@Column(name = "balance_amount", precision = 10, scale = 2)
	private BigDecimal balanceAmount = BigDecimal.ZERO;

	@Column(nullable = false, updatable = false)
	private LocalDateTime created_at;

	@Column(nullable = false)
	private LocalDateTime updated_at;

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

	public Tenant getTenant() {
		return tenant;
	}

	public Integer getTenantSubId() {
		return tenantSubId;
	}

	public void setTenantSubId(Integer tenantSubId) {
		this.tenantSubId = tenantSubId;
	}

	public void setTenant(Tenant tenant) {
		this.tenant = tenant;
	}

	public Subscription getSubscription() {
		return subscription;
	}

	public void setSubscription(Subscription subscription) {
		this.subscription = subscription;
	}

	public LocalDate getStartDate() {
		return startDate;
	}

	public void setStartDate(LocalDate startDate) {
		this.startDate = startDate;
	}

	public LocalDate getEndDate() {
		return endDate;
	}

	public void setEndDate(LocalDate endDate) {
		this.endDate = endDate;
	}

	public SubscriptionStatus getStatus() {
		return status;
	}

	public void setStatus(SubscriptionStatus status) {
		this.status = status;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public LocalDate getBalanceDueDate() {
		return balanceDueDate;
	}

	public void setBalanceDueDate(LocalDate balanceDueDate) {
		this.balanceDueDate = balanceDueDate;
	}

	public Boolean getIsPartiallyPaid() {
		return isPartiallyPaid;
	}

	public void setIsPartiallyPaid(Boolean isPartiallyPaid) {
		this.isPartiallyPaid = isPartiallyPaid;
	}

	public BigDecimal getBalanceAmount() {
		return balanceAmount;
	}

	public void setBalanceAmount(BigDecimal balanceAmount) {
		this.balanceAmount = balanceAmount;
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

	public List<SaPayment> getPayments() {
		return payments;
	}

	public void setPayments(List<SaPayment> payments) {
		this.payments = payments;
	}

}
