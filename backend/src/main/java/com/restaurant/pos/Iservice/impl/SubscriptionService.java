package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.restaurant.pos.CustomException.SubscriptionAlreadyExistsException;
import com.restaurant.pos.CustomException.SubscriptionMissingFieldException;
import com.restaurant.pos.CustomException.SubscriptionNotFoundException;
import com.restaurant.pos.Iservice.ISubscriptionService;
import com.restaurant.pos.RequestDto.SubscriptionRequestDto;
import com.restaurant.pos.ResponseDto.SubscriptionListResponseDto;
import com.restaurant.pos.ResponseDto.SubscriptionResponseDto;
import com.restaurant.pos.ResponseDto.SubscriptionResponseMessDto;
import com.restaurant.pos.entity.Subscription;
import com.restaurant.pos.entity.SubscriptionFeature;
import com.restaurant.pos.repository.SubscriptionRepository;

@Service
public class SubscriptionService implements ISubscriptionService {

	private SubscriptionRepository subscriptionRepo;

	@Autowired
	public SubscriptionService(SubscriptionRepository subscriptionRepo) {
		super();
		this.subscriptionRepo = subscriptionRepo;
	}

	@Override
	public SubscriptionResponseMessDto createSubscriptions(SubscriptionRequestDto subsreqDto) {
		// Validate required fields
		if (subsreqDto.getName() == null || subsreqDto.getName().trim().isEmpty()) {
			throw new SubscriptionMissingFieldException("Subscription name is required");
		}
		if (subsreqDto.getName().length() > 100) {
			throw new SubscriptionMissingFieldException("Name must not exceed 100 characters");
		}
		if (subsreqDto.getPrice() == null) {
			throw new SubscriptionMissingFieldException("Price is required");
		}
		if (subsreqDto.getPrice().compareTo(java.math.BigDecimal.ZERO) < 0) {
			throw new SubscriptionMissingFieldException("Price must be zero or greater");
		}
		if (subsreqDto.getCountNo() == null) {
			throw new SubscriptionMissingFieldException("Duration count (countNo) is required");
		}
		if (subsreqDto.getCountNo() < 1) {
			throw new SubscriptionMissingFieldException("Duration count must be at least 1");
		}
		if (subsreqDto.getPlanType() == null) {
			throw new SubscriptionMissingFieldException("Plan type (planType) is required");
		}
		if (subscriptionRepo.existsByName(subsreqDto.getName())) {
			throw new SubscriptionAlreadyExistsException(subsreqDto.getName() + " Subscription already exists");
		}

		Subscription subscriptionENTITY = new Subscription();
		subscriptionENTITY.setName(subsreqDto.getName());
		subscriptionENTITY.setPrice(subsreqDto.getPrice());
		subscriptionENTITY.setTagLine(subsreqDto.getTagLine());
		subscriptionENTITY.setCountNo(subsreqDto.getCountNo());
		subscriptionENTITY.setPlanType(subsreqDto.getPlanType());
		subscriptionENTITY.setIsActive(subsreqDto.getIsActive());
		subscriptionENTITY.setIsTrial(subsreqDto.getIsTrial());
		subscriptionENTITY.setIsDeleted(subsreqDto.getIsDeleted() != null ? subsreqDto.getIsDeleted() : false);

		List<SubscriptionFeature> lisOfSUBsFeature = new ArrayList<>();
		
		if (subsreqDto.getFeatures() != null) {
			for (String featText : subsreqDto.getFeatures()) {
				if (featText == null || featText.trim().isEmpty()) {
					continue; // skip empty features
				}
				SubscriptionFeature subscriptionFeature = new SubscriptionFeature();
				subscriptionFeature.setSubscription(subscriptionENTITY);
				subscriptionFeature.setFeatureName(featText);
				subscriptionFeature.setEnabled(true); // Default to enabled
				lisOfSUBsFeature.add(subscriptionFeature);
			}
		}

		subscriptionENTITY.setSubscriptionFeature(lisOfSUBsFeature);

		subscriptionRepo.save(subscriptionENTITY);

		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage("Subscription Created");
		response.setStatusCode(201);
		return response;
	}

	@Override
	public SubscriptionListResponseDto getAllSubscription() {
		List<Subscription> subsfromDB = subscriptionRepo.findByIsDeletedFalse();
		if (subsfromDB == null || subsfromDB.isEmpty()) {
			throw new SubscriptionNotFoundException("Not yet Subscription created");
		}

		List<SubscriptionResponseDto> listSubsDto = new ArrayList<>();
		for (Subscription subscription : subsfromDB) {
			SubscriptionResponseDto dto = mapToResponseDto(subscription);
			listSubsDto.add(dto);
		}

		SubscriptionListResponseDto response = new SubscriptionListResponseDto();
		response.setMessage("Subscriptions Fetched Successfully");
		response.setStatusCode(200);
		response.setData(listSubsDto);
		return response;
	}

	@Override
	public SubscriptionResponseMessDto deleteSubscription(Integer subsId) {
		Subscription subscriptionEntity = subscriptionRepo.findById(subsId)
				.orElseThrow(() -> new SubscriptionNotFoundException("No subscription Found"));

		if (Boolean.TRUE.equals(subscriptionEntity.getIsDeleted())) {
			throw new SubscriptionNotFoundException("No subscription Found");
		}

		subscriptionEntity.setIsDeleted(true);
		subscriptionRepo.save(subscriptionEntity);

		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage(subscriptionEntity.getName() + " Subscription Successfully Deleted");
		response.setStatusCode(200);
		return response;
	}

	@Override
	public SubscriptionResponseDto getSubscriptionById(Integer subsId) {
		Subscription subscription = subscriptionRepo.findById(subsId)
				.orElseThrow(() -> new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found"));
		if (Boolean.TRUE.equals(subscription.getIsDeleted())) {
			throw new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found");
		}
		return mapToResponseDto(subscription);
	}

	@Override
	public SubscriptionResponseMessDto updateSubscription(Integer subsId, SubscriptionRequestDto subsreqDto) {
		// Validate required fields
		if (subsreqDto.getName() == null || subsreqDto.getName().trim().isEmpty()) {
			throw new SubscriptionMissingFieldException("Subscription name is required");
		}
		if (subsreqDto.getName().length() > 100) {
			throw new SubscriptionMissingFieldException("Name must not exceed 100 characters");
		}
		if (subsreqDto.getPrice() == null) {
			throw new SubscriptionMissingFieldException("Price is required");
		}
		if (subsreqDto.getPrice().compareTo(java.math.BigDecimal.ZERO) < 0) {
			throw new SubscriptionMissingFieldException("Price must be zero or greater");
		}
		if (subsreqDto.getCountNo() == null) {
			throw new SubscriptionMissingFieldException("Duration count (countNo) is required");
		}
		if (subsreqDto.getCountNo() < 1) {
			throw new SubscriptionMissingFieldException("Duration count must be at least 1");
		}
		if (subsreqDto.getPlanType() == null) {
			throw new SubscriptionMissingFieldException("Plan type (planType) is required");
		}
		Subscription subscriptionENTITY = subscriptionRepo.findById(subsId)
				.orElseThrow(() -> new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found"));

		if (Boolean.TRUE.equals(subscriptionENTITY.getIsDeleted())) {
			throw new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found");
		}

		// Check if name is being changed and if it already exists
		if (!subscriptionENTITY.getName().equals(subsreqDto.getName()) && subscriptionRepo.existsByName(subsreqDto.getName())) {
			throw new SubscriptionAlreadyExistsException(subsreqDto.getName() + " Subscription already exists");
		}

		subscriptionENTITY.setName(subsreqDto.getName());
		subscriptionENTITY.setPrice(subsreqDto.getPrice());
		subscriptionENTITY.setTagLine(subsreqDto.getTagLine());
		subscriptionENTITY.setCountNo(subsreqDto.getCountNo());
		subscriptionENTITY.setPlanType(subsreqDto.getPlanType());
		subscriptionENTITY.setIsActive(subsreqDto.getIsActive());
		subscriptionENTITY.setIsTrial(subsreqDto.getIsTrial());
		if (subsreqDto.getIsDeleted() != null) {
			subscriptionENTITY.setIsDeleted(subsreqDto.getIsDeleted());
		}

		// Update features
		if (subscriptionENTITY.getSubscriptionFeature() != null) {
			subscriptionENTITY.getSubscriptionFeature().clear();
		} else {
			subscriptionENTITY.setSubscriptionFeature(new ArrayList<>());
		}

		if (subsreqDto.getFeatures() != null) {
			for (String featText : subsreqDto.getFeatures()) {
				if (featText == null || featText.trim().isEmpty()) {
					continue; // skip empty features
				}
				SubscriptionFeature subscriptionFeature = new SubscriptionFeature();
				subscriptionFeature.setSubscription(subscriptionENTITY);
				subscriptionFeature.setFeatureName(featText);
				subscriptionFeature.setEnabled(true); // Default to enabled
				subscriptionENTITY.getSubscriptionFeature().add(subscriptionFeature);
			}
		}

		subscriptionRepo.save(subscriptionENTITY);

		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage("Subscription Updated Successfully");
		response.setStatusCode(200);
		return response;
	}

	private SubscriptionResponseDto mapToResponseDto(Subscription subscription) {
		SubscriptionResponseDto dto = new SubscriptionResponseDto();
		dto.setId(subscription.getId());
		dto.setName(subscription.getName());
		dto.setTagLine(subscription.getTagLine());
		dto.setPrice(subscription.getPrice());
		dto.setCountNo(subscription.getCountNo());
		dto.setPlanType(subscription.getPlanType());
		dto.setIsTrial(subscription.getIsTrial());
		dto.setIsActive(subscription.getIsActive());
		dto.setIsDeleted(subscription.getIsDeleted());

		List<String> featTexts = new ArrayList<>();
		if (subscription.getSubscriptionFeature() != null) {
			for (SubscriptionFeature sf : subscription.getSubscriptionFeature()) {
				featTexts.add(sf.getFeatureName());
			}
		}
		dto.setFeatures(featTexts);

		int subscribersCount = 0;
		if (subscription.getTenantSubscriptions() != null) {
			for (com.restaurant.pos.entity.TenantSubscription ts : subscription.getTenantSubscriptions()) {
				if (Boolean.TRUE.equals(ts.getIsActive())) {
					subscribersCount++;
				}
			}
		}
		dto.setSubscribers(subscribersCount);

		return dto;
	}

}
