package com.restaurant.pos.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.restaurant.pos.Enum.DiscountType;
import com.restaurant.pos.Enum.OrderStatus;
import com.restaurant.pos.Enum.OrderType;
import com.restaurant.pos.Enum.PaymentMethod;
import com.restaurant.pos.Enum.addressLabel;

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
import jakarta.persistence.Table;

@Entity
@Table(name = "order_table")
public class Orders {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer orderId;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private OrderType orderType;

	private String name;

	@Column(name = "phone_number")
	private String phoneNumber;

	@Enumerated(EnumType.STRING)
	@Column(name = "address_label")
	private addressLabel addressLabel;

	@Column(name = "house_no")
	private String houseNo;

	private String street;

	@Column(name = "area_name")
	private String areaName;

	private Integer pincode;

	// discountValue stores the raw number: e.g. 40 for 40% or 100 for ₹100 flat
	@Column(name = "discount_value")
	private BigDecimal discountValue;

	@Enumerated(EnumType.STRING)
	@Column(name = "discount_type")
	private DiscountType discountType;

	@Enumerated(EnumType.STRING)
	@Column(name = "payment_method")
	private PaymentMethod paymentMethod;

	@Column(name = "total_amount")
	private Double totalAmount;

	@Column(name = "sub_total")
	private Double subTotal;

	@Column(name = "total_tax")
	private Double totalTax;

	@Column(name = "TAX_PERCENTAGE")
	private Double taxPercentage;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, columnDefinition = "VARCHAR(20)")
	private OrderStatus status;

	@Column(nullable = false, updatable = false)
	private LocalDateTime created_at;

	// RelationShip (M)Orders --> (1)DineInTable
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "dine_id", nullable = true)
	private DineIn dineIn;

	// One Order ---> Many OrderItems
	@OneToMany(mappedBy = "orderTable", cascade = CascadeType.ALL)
	private List<OrderItem> orderItems;

	// One Order ---> Many Payments (for Split Bill)
	@OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
	private List<OrderPayment> payments;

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

	// this shld hv relationship wit SignUpUser.java
	// private String created_by;
	// private String updated_by;

	// Getters and Setters
	public Integer getOrderId() {
		return orderId;
	}

	public void setOrderId(Integer orderId) {
		this.orderId = orderId;
	}

	public OrderType getOrderType() {
		return orderType;
	}

	public void setOrderType(OrderType orderType) {
		this.orderType = orderType;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getPhoneNumber() {
		return phoneNumber;
	}

	public void setPhoneNumber(String phoneNumber) {
		this.phoneNumber = phoneNumber;
	}

	public addressLabel getAddressLabel() {
		return addressLabel;
	}

	public String getHouseNo() {
		return houseNo;
	}

	public void setHouseNo(String houseNo) {
		this.houseNo = houseNo;
	}

	public String getStreet() {
		return street;
	}

	public void setStreet(String street) {
		this.street = street;
	}

	public String getAreaName() {
		return areaName;
	}

	public void setAreaName(String areaName) {
		this.areaName = areaName;
	}

	public Integer getPincode() {
		return pincode;
	}

	public void setPincode(Integer pincode) {
		this.pincode = pincode;
	}

	public PaymentMethod getPaymentMethod() {
		return paymentMethod;
	}

	public void setPaymentMethod(PaymentMethod paymentMethod) {
		this.paymentMethod = paymentMethod;
	}

	public Double getTotalAmount() {
		return totalAmount;
	}

	public void setTotalAmount(Double totalAmount) {
		this.totalAmount = totalAmount;
	}

	public Double getSubTotal() {
		return subTotal;
	}

	public void setSubTotal(Double subTotal) {
		this.subTotal = subTotal;
	}

	public Double getTotalTax() {
		return totalTax;
	}

	public void setTotalTax(Double totalTax) {
		this.totalTax = totalTax;
	}

	public Double getTaxPercentage() {
		return taxPercentage;
	}

	public void setTaxPercentage(Double taxPercentage) {
		this.taxPercentage = taxPercentage;
	}

	public OrderStatus getStatus() {
		return status;
	}

	public void setStatus(OrderStatus status) {
		this.status = status;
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

	public List<OrderItem> getOrderItems() {
		return orderItems;
	}

	public void setOrderItems(List<OrderItem> orderItems) {
		this.orderItems = orderItems;
	}

	public DineIn getDineIn() {
		return dineIn;
	}

	public void setDineIn(DineIn dineIn) {
		this.dineIn = dineIn;
	}

	public void setAddressLabel(addressLabel addressLabel2) {
		this.addressLabel = addressLabel2;
	}

	public BigDecimal getDiscountValue() {
		return discountValue;
	}

	public void setDiscountValue(BigDecimal discountValue) {
		this.discountValue = discountValue;
	}

	public DiscountType getDiscountType() {
		return discountType;
	}

	public void setDiscountType(DiscountType discountType) {
		this.discountType = discountType;
	}

	public List<OrderPayment> getPayments() {
		return payments;
	}

	public void setPayments(List<OrderPayment> payments) {
		this.payments = payments;
	}

}
