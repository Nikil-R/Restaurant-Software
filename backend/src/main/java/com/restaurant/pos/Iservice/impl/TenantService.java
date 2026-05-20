package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.EmailAlreadyExistsException;
import com.restaurant.pos.CustomException.FssaiNumberAlreadyExistsException;
import com.restaurant.pos.CustomException.GstNumberAlreadyExistsException;
import com.restaurant.pos.CustomException.SubscriptionNotFoundException;
import com.restaurant.pos.CustomException.TenantMissingFieldException;
import com.restaurant.pos.CustomException.TenantNotFoundException;
import com.restaurant.pos.Enum.TenantStatus;
import com.restaurant.pos.Iservice.ITenantService;
import com.restaurant.pos.RequestDto.MessageResponse;
import com.restaurant.pos.RequestDto.TenantRequestDto;
import com.restaurant.pos.ResponseDto.TenantListResponseDto;
import com.restaurant.pos.ResponseDto.TenantResponseDto;
import com.restaurant.pos.ResponseDto.TenantResponsewthMessDto;
import com.restaurant.pos.entity.Subscription;
import com.restaurant.pos.entity.Tenant;
import com.restaurant.pos.repository.SubscriptionRepository;
import com.restaurant.pos.repository.TenantRepository;

@Service
public class TenantService implements ITenantService {

	private TenantRepository tenantRepo;
	private SubscriptionRepository subscriptionRepo;
	private ModelMapper modelMapper;

	@Autowired
	public TenantService(TenantRepository tenantRepo, SubscriptionRepository subscriptionRepo,
			ModelMapper modelMapper) {
		super();
		this.tenantRepo = tenantRepo;
		this.subscriptionRepo = subscriptionRepo;
		this.modelMapper = modelMapper;
	}

	@Override
	public TenantResponsewthMessDto createTenant(TenantRequestDto reqDto) {
		// Validate required fields
		if (reqDto.getRestaurantName() == null || reqDto.getRestaurantName().trim().isEmpty()) {
			throw new TenantMissingFieldException("Restaurant name is required");
		}
		if (reqDto.getRestaurantName().length() > 255) {
			throw new TenantMissingFieldException("Restaurant name must not exceed 255 characters");
		}
		if (reqDto.getEmail() == null || reqDto.getEmail().trim().isEmpty()) {
			throw new TenantMissingFieldException("Email is required");
		}
		if (!reqDto.getEmail().matches("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,6}$")) {
			throw new TenantMissingFieldException("Must be a valid email address");
		}
		if (reqDto.getPhone() == null || reqDto.getPhone().trim().isEmpty()) {
			throw new TenantMissingFieldException("Phone number is required");
		}
		if (!reqDto.getPhone().matches("^[0-9]{10}$")) {
			throw new TenantMissingFieldException("Phone must be exactly 10 digits");
		}
		if (reqDto.getGstNumber() == null || reqDto.getGstNumber().trim().isEmpty()) {
			throw new TenantMissingFieldException("GST number is required");
		}
		if (reqDto.getFssaiNumber() == null || reqDto.getFssaiNumber().trim().isEmpty()) {
			throw new TenantMissingFieldException("FSSAI number is required");
		}
		if (reqDto.getAddress() == null || reqDto.getAddress().trim().isEmpty()) {
			throw new TenantMissingFieldException("Address is required");
		}
		if (reqDto.getCity() == null || reqDto.getCity().trim().isEmpty()) {
			throw new TenantMissingFieldException("City is required");
		}
		if (reqDto.getState() == null || reqDto.getState().trim().isEmpty()) {
			throw new TenantMissingFieldException("State is required");
		}
		if (reqDto.getPincode() == null || reqDto.getPincode().trim().isEmpty()) {
			throw new TenantMissingFieldException("Pincode is required");
		}
		if (!reqDto.getPincode().matches("^[0-9]{6}$")) {
			throw new TenantMissingFieldException("Pincode must be exactly 6 digits");
		}

		// 1. Check if the Email is already registered
		if (tenantRepo.existsByEmail(reqDto.getEmail())) {
			throw new EmailAlreadyExistsException("A restaurant with this email is already registered.");
		}

		// 2. Check if the GST Number is already in use
		if (reqDto.getGstNumber() != null && !reqDto.getGstNumber().trim().isEmpty() && tenantRepo.existsByGstNumber(reqDto.getGstNumber())) {
			throw new GstNumberAlreadyExistsException("A restaurant with this GST Number is already registered.");
		}

		// 3. Check if the FSSAI License is already in use
		if (reqDto.getFssaiNumber() != null && !reqDto.getFssaiNumber().trim().isEmpty() && tenantRepo.existsByFssaiNumber(reqDto.getFssaiNumber())) {
			throw new FssaiNumberAlreadyExistsException("A restaurant with this FSSAI License is already registered.");
		}

		Tenant tenant = new Tenant();
		tenant.setRestaurantName(reqDto.getRestaurantName());
		tenant.setOwnerName(reqDto.getRestaurantName() + " Owner"); // Just setting a default or add ownerName to DTO
		tenant.setEmail(reqDto.getEmail());
		tenant.setPhone(reqDto.getPhone());
		tenant.setGstNumber(reqDto.getGstNumber());
		tenant.setFssaiNumber(reqDto.getFssaiNumber());
		tenant.setAddress(reqDto.getAddress());
		tenant.setCity(reqDto.getCity());
		tenant.setState(reqDto.getState());
		tenant.setPincode(reqDto.getPincode());
		
		tenant.setStatus(TenantStatus.PENDING); // Initial status
		tenant.setIsActive(true);

		if (reqDto.getSelectedSubscriptionId() != null) {
			Subscription subscription = subscriptionRepo.findById(reqDto.getSelectedSubscriptionId().intValue())
					.orElseThrow(() -> new SubscriptionNotFoundException("Subscription not found"));
			if (Boolean.TRUE.equals(subscription.getIsDeleted()) || !Boolean.TRUE.equals(subscription.getIsActive())) {
				throw new SubscriptionNotFoundException("Subscription is either deleted or inactive");
			}
			tenant.setCurrentPlan(subscription);
		}

		tenantRepo.save(tenant);
		TenantResponsewthMessDto response = new TenantResponsewthMessDto();
		response.setMessage("Tenant Created Successfully and pending payment.");
		response.setStatusCode(201);
		return response;
	}

	@Override
	public TenantListResponseDto getAllTenants() {
		List<Tenant> tenants = tenantRepo.findAll();
		List<TenantResponseDto> dtos = new ArrayList<>();
		for (Tenant t : tenants) {
			if (Boolean.TRUE.equals(t.getIsActive())) {
				dtos.add(modelMapper.map(t, TenantResponseDto.class));
			}
		}
		TenantListResponseDto response = new TenantListResponseDto();
		response.setMessage("Tenants Fetched Successfully");
		response.setStatusCode(200);
		response.setData(dtos);
		return response;
	}

	@Override
	public TenantResponseDto getTenantById(Integer tenantId) {
		Tenant tenant = tenantRepo.findById(tenantId)
				.filter(Tenant::getIsActive)
				.orElseThrow(() -> new TenantNotFoundException("Tenant not found"));
		return modelMapper.map(tenant, TenantResponseDto.class);
	}

	@Override
	public TenantResponsewthMessDto updateTenant(Integer tenantId, TenantRequestDto reqDto) {
		// Validate required fields
		if (reqDto.getRestaurantName() == null || reqDto.getRestaurantName().trim().isEmpty()) {
			throw new TenantMissingFieldException("Restaurant name is required");
		}
		if (reqDto.getRestaurantName().length() > 255) {
			throw new TenantMissingFieldException("Restaurant name must not exceed 255 characters");
		}
		if (reqDto.getEmail() == null || reqDto.getEmail().trim().isEmpty()) {
			throw new TenantMissingFieldException("Email is required");
		}
		if (!reqDto.getEmail().matches("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,6}$")) {
			throw new TenantMissingFieldException("Must be a valid email address");
		}
		if (reqDto.getPhone() == null || reqDto.getPhone().trim().isEmpty()) {
			throw new TenantMissingFieldException("Phone number is required");
		}
		if (!reqDto.getPhone().matches("^[0-9]{10}$")) {
			throw new TenantMissingFieldException("Phone must be exactly 10 digits");
		}
		if (reqDto.getGstNumber() == null || reqDto.getGstNumber().trim().isEmpty()) {
			throw new TenantMissingFieldException("GST number is required");
		}
		if (reqDto.getFssaiNumber() == null || reqDto.getFssaiNumber().trim().isEmpty()) {
			throw new TenantMissingFieldException("FSSAI number is required");
		}
		if (reqDto.getAddress() == null || reqDto.getAddress().trim().isEmpty()) {
			throw new TenantMissingFieldException("Address is required");
		}
		if (reqDto.getCity() == null || reqDto.getCity().trim().isEmpty()) {
			throw new TenantMissingFieldException("City is required");
		}
		if (reqDto.getState() == null || reqDto.getState().trim().isEmpty()) {
			throw new TenantMissingFieldException("State is required");
		}
		if (reqDto.getPincode() == null || reqDto.getPincode().trim().isEmpty()) {
			throw new TenantMissingFieldException("Pincode is required");
		}
		if (!reqDto.getPincode().matches("^[0-9]{6}$")) {
			throw new TenantMissingFieldException("Pincode must be exactly 6 digits");
		}

		Tenant tenant = tenantRepo.findById(tenantId)
				.orElseThrow(() -> new TenantNotFoundException("Tenant not found"));

		tenant.setRestaurantName(reqDto.getRestaurantName());
		tenant.setEmail(reqDto.getEmail());
		tenant.setPhone(reqDto.getPhone());
		tenant.setGstNumber(reqDto.getGstNumber());
		tenant.setFssaiNumber(reqDto.getFssaiNumber());
		tenant.setAddress(reqDto.getAddress());
		tenant.setCity(reqDto.getCity());
		tenant.setState(reqDto.getState());
		tenant.setPincode(reqDto.getPincode());

		if (reqDto.getStatus() != null) {
			tenant.setStatus(reqDto.getStatus());
		}

		if (reqDto.getSelectedSubscriptionId() != null) {
			Subscription subscription = subscriptionRepo.findById(reqDto.getSelectedSubscriptionId().intValue())
					.orElseThrow(() -> new SubscriptionNotFoundException("Subscription not found"));
			if (Boolean.TRUE.equals(subscription.getIsDeleted()) || !Boolean.TRUE.equals(subscription.getIsActive())) {
				throw new SubscriptionNotFoundException("Subscription is either deleted or inactive");
			}
			tenant.setCurrentPlan(subscription);
		}

		tenantRepo.save(tenant);
		
		TenantResponsewthMessDto response = new TenantResponsewthMessDto();
		response.setMessage("Tenant Updated Successfully.");
		response.setStatusCode(200);
		return response;
	}

	@Override
	public TenantResponsewthMessDto deleteTenant(Integer tenantId) {
		Tenant tenant = tenantRepo.findById(tenantId)
				.orElseThrow(() -> new TenantNotFoundException("Tenant not found"));
		
		tenant.setIsActive(false); // soft delete
		tenantRepo.save(tenant);
		
		TenantResponsewthMessDto response = new TenantResponsewthMessDto();
		response.setMessage("Tenant Deleted Successfully");
		response.setStatusCode(200);
		return response;
	}
}
