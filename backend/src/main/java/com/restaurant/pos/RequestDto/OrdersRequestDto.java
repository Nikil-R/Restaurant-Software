package com.restaurant.pos.RequestDto;

import java.math.BigDecimal;
import java.util.List;

import com.restaurant.pos.Enum.DiscountType;
import com.restaurant.pos.Enum.OrderStatus;
import com.restaurant.pos.Enum.OrderType;
import com.restaurant.pos.Enum.PaymentMethod;
import com.restaurant.pos.Enum.addressLabel;

public class OrdersRequestDto {

	private OrderType orderType;
	private String name;
	private String phoneNumber;
	private Integer dineInId;
	private addressLabel addressLabel;
	private String houseNo;
	private String street;
	private String area_name;
	private Integer pincode;
	private PaymentMethod paymentMethod;
	private BigDecimal discount; // the raw value (40 for 40%, or 100 for ₹100 flat)
	private DiscountType discountType; // PERCENTAGE or FLAT
	private OrderStatus orderStatus;
	private List<OrderItemRequestDto> orderItemReqdtos;
	private List<OrderPaymentRequestDto> payments;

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

	public Integer getDineInId() {
		return dineInId;
	}

	public void setDineInId(Integer dineInId) {
		this.dineInId = dineInId;
	}

	public addressLabel getAddressLabel() {
		return addressLabel;
	}

	public void setAddressLabel(addressLabel addressLabel) {
		this.addressLabel = addressLabel;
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

	public String getArea_name() {
		return area_name;
	}

	public void setArea_name(String area_name) {
		this.area_name = area_name;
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

	public BigDecimal getDiscount() {
		return discount;
	}

	public void setDiscount(BigDecimal discount) {
		this.discount = discount;
	}

	public DiscountType getDiscountType() {
		return discountType;
	}

	public void setDiscountType(DiscountType discountType) {
		this.discountType = discountType;
	}

	public OrderStatus getOrderStatus() {
		return orderStatus;
	}

	public void setOrderStatus(OrderStatus orderStatus) {
		this.orderStatus = orderStatus;
	}

	public List<OrderItemRequestDto> getOrderItemReqdtos() {
		return orderItemReqdtos;
	}

	public void setOrderItemReqdtos(List<OrderItemRequestDto> orderItemReqdtos) {
		this.orderItemReqdtos = orderItemReqdtos;
	}

	public List<OrderPaymentRequestDto> getPayments() {
		return payments;
	}

	public void setPayments(List<OrderPaymentRequestDto> payments) {
		this.payments = payments;
	}

}
