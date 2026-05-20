package com.restaurant.pos.Iservice.impl;

import java.time.LocalDate;

import java.time.LocalDateTime;
import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.SaPaymentMissingFieldException;
import com.restaurant.pos.CustomException.TenantNotFoundException;
import com.restaurant.pos.CustomException.SubscriptionNotFoundException;
import com.restaurant.pos.CustomException.PaymentAmountMismatchException;
import com.restaurant.pos.CustomException.TransactionIdAlreadyExistsException;
import com.restaurant.pos.Enum.PaymentStatus;
import com.restaurant.pos.Enum.SubscriptionStatus;
import com.restaurant.pos.Enum.TenantStatus;
import com.restaurant.pos.Iservice.ISaPaymentService;
import com.restaurant.pos.RequestDto.SaPaymentRequestDto;
import com.restaurant.pos.ResponseDto.SaPaymentResponseWithMessDto;
import com.restaurant.pos.entity.SaPayment;
import com.restaurant.pos.entity.Subscription;
import com.restaurant.pos.entity.Tenant;
import com.restaurant.pos.entity.TenantSubscription;
import com.restaurant.pos.repository.SaPaymentRepository;
import com.restaurant.pos.repository.SubscriptionRepository;
import com.restaurant.pos.repository.TenantRepository;
import com.restaurant.pos.repository.TenantSubscriptionRepository;

@Service
public class SaPaymentService implements ISaPaymentService {

	private SaPaymentRepository saPaymentRepo;
	private TenantRepository tenantRepo;
	private SubscriptionRepository subscriptionRepo;
	private TenantSubscriptionRepository tenantSubscriptionRepo;

	@Autowired
	public SaPaymentService(SaPaymentRepository saPaymentRepo, TenantRepository tenantRepo,
			SubscriptionRepository subscriptionRepo, TenantSubscriptionRepository tenantSubscriptionRepo) {
		super();
		this.saPaymentRepo = saPaymentRepo;
		this.tenantRepo = tenantRepo;
		this.subscriptionRepo = subscriptionRepo;
		this.tenantSubscriptionRepo = tenantSubscriptionRepo;
	}

	public SaPaymentResponseWithMessDto processPaymentAndActivateSubscription(SaPaymentRequestDto reqDto) {
		// Validate required fields
		if (reqDto.getTenantId() == null) {
			throw new SaPaymentMissingFieldException("Tenant ID is required");
		}
		if (reqDto.getSubscriptionId() == null) {
			throw new SaPaymentMissingFieldException("Subscription ID is required");
		}
		if (reqDto.getAmount() == null) {
			throw new SaPaymentMissingFieldException("Amount is required");
		}
		if (reqDto.getAmount().compareTo(java.math.BigDecimal.ZERO) <= 0) {
			throw new SaPaymentMissingFieldException("Amount must be greater than zero");
		}
		if (reqDto.getPaymentMethod() == null) {
			throw new SaPaymentMissingFieldException("Payment method is required");
		}
		if (reqDto.getTransactionId() != null && !reqDto.getTransactionId().trim().isEmpty()) {
			if (saPaymentRepo.findByTransactionId(reqDto.getTransactionId()).isPresent()) {
				throw new TransactionIdAlreadyExistsException("Payment failed: Transaction ID '" + reqDto.getTransactionId() + "' already exists.");
			}
		}

		// Automatically set payment status as SUCCESS securely in the backend
		PaymentStatus paymentStatus = PaymentStatus.SUCCESS;

		// 1. Fetch Tenant
		Tenant tenant = tenantRepo.findById(reqDto.getTenantId())
				.orElseThrow(() -> new TenantNotFoundException("Tenant not found"));

		// 2. Fetch the Subscription they are paying for
		Subscription subscription = subscriptionRepo.findById(reqDto.getSubscriptionId())
				.orElseThrow(() -> new SubscriptionNotFoundException("Subscription not found"));

		if (Boolean.TRUE.equals(subscription.getIsDeleted())) {
			throw new SubscriptionNotFoundException("Subscription not found");
		}

		// Verify that the payment amount does not exceed the configured subscription price
		if (reqDto.getAmount().compareTo(subscription.getPrice()) > 0) {
			throw new PaymentAmountMismatchException(
					"Payment amount cannot exceed the subscription plan price of " + subscription.getPrice());
		}

		// 3. Create TenantSubscription (Junction logic triggered upon payment)
		TenantSubscription tenantSub = new TenantSubscription();
		tenantSub.setTenant(tenant);
		tenantSub.setSubscription(subscription);

		tenantSub.setStatus(SubscriptionStatus.ACTIVE);
		tenantSub.setStartDate(LocalDate.now());

		LocalDate endDate = LocalDate.now();
		int count = subscription.getCountNo() != null ? subscription.getCountNo() : 1;
		if (subscription.getPlanType() != null) {
			switch (subscription.getPlanType()) {
			case DAYS:
				endDate = endDate.plusDays(count);
				break;
			case WEEKS:
				endDate = endDate.plusWeeks(count);
				break;
			case MONTHS:
				endDate = endDate.plusMonths(count);
				break;
			case YEARS:
				endDate = endDate.plusYears(count);
				break;
			}
		} else {
			endDate = endDate.plusDays(count);
		}
		tenantSub.setEndDate(endDate);

		tenantSub.setIsActive(true);

		boolean isPartial = reqDto.getAmount().compareTo(subscription.getPrice()) < 0;
		tenantSub.setIsPartiallyPaid(isPartial);
		if (isPartial) {
			int graceDays = reqDto.getGraceDays() != null ? reqDto.getGraceDays() : 7;
			tenantSub.setBalanceDueDate(LocalDate.now().plusDays(graceDays));
			BigDecimal balance = subscription.getPrice().subtract(reqDto.getAmount());
			tenantSub.setBalanceAmount(balance);
		} else {
			tenantSub.setBalanceAmount(BigDecimal.ZERO);
		}

		// Save TenantSubscription
		tenantSub = tenantSubscriptionRepo.save(tenantSub);

		// 4. Record Payment
		SaPayment payment = new SaPayment();
		payment.setTenant(tenant);
		payment.setTenantSubscription(tenantSub);
		payment.setAmount(reqDto.getAmount());
		payment.setPaymentMethod(reqDto.getPaymentMethod());
		payment.setPaymentStatus(paymentStatus);
		payment.setTransactionId(reqDto.getTransactionId());
		payment.setPaidAt(LocalDateTime.now());

		saPaymentRepo.save(payment);

		// 5. Update Tenant Status to Active and set plan
		tenant.setStatus(TenantStatus.ACTIVE); // Activate tenant
		tenant.setCurrentPlan(subscription); // Set active plan
		tenantRepo.save(tenant);

		SaPaymentResponseWithMessDto response = new SaPaymentResponseWithMessDto();
		response.setMessage("Payment processed successfully. Subscription linked!");
		response.setStatusCode(200);
		return response;
	}
}
