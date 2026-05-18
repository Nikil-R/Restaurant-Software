package com.restaurant.pos.entity;

import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.restaurant.pos.Enum.TenantStatus;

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
public class Tenant {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer tenantId;

	@Column(name = "restaurant_name", nullable = false, length = 150)
	private String restaurantName;

	@Column(name = "owner_name", nullable = false, length = 100)
	private String ownerName;

	@Column(nullable = false, length = 150, unique = true)
	private String email;

	@Column(length = 20)
	private String phone;

	@Column(name = "gst_number", length = 30, unique = true)
	private String gstNumber;

	@Column(name = "fssai_number", length = 50, unique = true)
	private String fssaiNumber;

	@Column(columnDefinition = "TEXT")
	private String address;

	@Column(length = 100)
	private String city;

	@Column(length = 100)
	private String state;

	@Column(length = 10)
	private String pincode;

//	@Column(name = "logo_url", length = 500)
//	private String logoUrl;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private TenantStatus status;

	@Column(name = "is_active")
	private Boolean isActive = true;

	// ManyToOne → Subscription (current active plan, nullable)
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "current_plan_id", nullable = true)
	private Subscription currentPlan;

	// OneToMany → TenantSubscription (full plan history)
	@OneToMany(mappedBy = "tenant", cascade = CascadeType.ALL)
	@JsonManagedReference(value = "tenant-tenantSubscription")
	private List<TenantSubscription> tenantSubscriptions;

	// OneToMany → SaPayment
	@OneToMany(mappedBy = "tenant", cascade = CascadeType.ALL)
	@JsonManagedReference(value = "tenant-payment")
	private List<SaPayment> payments;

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

	public String getRestaurantName() {
		return restaurantName;
	}

	public Integer getTenantId() {
		return tenantId;
	}

	public void setTenantId(Integer tenantId) {
		this.tenantId = tenantId;
	}

	public void setRestaurantName(String restaurantName) {
		this.restaurantName = restaurantName;
	}

	public String getOwnerName() {
		return ownerName;
	}

	public void setOwnerName(String ownerName) {
		this.ownerName = ownerName;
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

	public String getGstNumber() {
		return gstNumber;
	}

	public void setGstNumber(String gstNumber) {
		this.gstNumber = gstNumber;
	}

	public String getFssaiNumber() {
		return fssaiNumber;
	}

	public void setFssaiNumber(String fssaiNumber) {
		this.fssaiNumber = fssaiNumber;
	}

	public String getAddress() {
		return address;
	}

	public void setAddress(String address) {
		this.address = address;
	}

	public String getCity() {
		return city;
	}

	public void setCity(String city) {
		this.city = city;
	}

	public String getState() {
		return state;
	}

	public void setState(String state) {
		this.state = state;
	}

	public String getPincode() {
		return pincode;
	}

	public void setPincode(String pincode) {
		this.pincode = pincode;
	}

//	public String getLogoUrl() {
//		return logoUrl;
//	}
//
//	public void setLogoUrl(String logoUrl) {
//		this.logoUrl = logoUrl;
//	}

	public TenantStatus getStatus() {
		return status;
	}

	public void setStatus(TenantStatus status) {
		this.status = status;
	}

	public Boolean getIsActive() {
		return isActive;
	}

	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}

	public Subscription getCurrentPlan() {
		return currentPlan;
	}

	public void setCurrentPlan(Subscription currentPlan) {
		this.currentPlan = currentPlan;
	}

	public List<TenantSubscription> getTenantSubscriptions() {
		return tenantSubscriptions;
	}

	public void setTenantSubscriptions(List<TenantSubscription> tenantSubscriptions) {
		this.tenantSubscriptions = tenantSubscriptions;
	}

	public List<SaPayment> getPayments() {
		return payments;
	}

	public void setPayments(List<SaPayment> payments) {
		this.payments = payments;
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

}
