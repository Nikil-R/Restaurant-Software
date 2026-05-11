package com.restaurant.pos.ResponseDto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.restaurant.pos.Enum.DiscountType;
import com.restaurant.pos.Enum.OrderStatus;
import com.restaurant.pos.Enum.OrderType;
import com.restaurant.pos.Enum.PaymentMethod;
import com.restaurant.pos.Enum.addressLabel;

public class OrderResponseDto {

    private Integer orderId;
    private OrderType orderType;
    private String name;
    private String phoneNumber;
    private addressLabel addressLabel;
    private String houseNo;
    private String street;
    private String areaName;
    private Integer pincode;
    private BigDecimal discountValue; // raw number: 40 for 40%, or 100 for ₹100 flat
    private DiscountType discountType;  // PERCENTAGE or FLAT
    private PaymentMethod paymentMethod;
    private Double totalAmount;
    private Double subTotal;
    private Double totalTax;
    private Double taxPercentage;
    private OrderStatus status;
    private LocalDateTime createdAt;
    
    // Dine in specific
    private String tableName; // If null, the frontend should gracefully hide it!

    private List<OrderFoodItemDto> orderItems;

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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getTableName() {
        return tableName;
    }

    public void setTableName(String tableName) {
        this.tableName = tableName;
    }

    public List<OrderFoodItemDto> getOrderItems() {
        return orderItems;
    }

    public void setOrderItems(List<OrderFoodItemDto> orderItems) {
        this.orderItems = orderItems;
    }
}
