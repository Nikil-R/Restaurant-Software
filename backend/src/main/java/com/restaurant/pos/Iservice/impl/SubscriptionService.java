package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.modelmapper.ModelMapper;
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
import com.restaurant.pos.entity.Feature;
import com.restaurant.pos.entity.Subscription;
import com.restaurant.pos.entity.SubscriptionFeature;
import com.restaurant.pos.repository.FeatureRepository;
import com.restaurant.pos.repository.SubscriptionRepository;

@Service
public class SubscriptionService implements ISubscriptionService {

	private SubscriptionRepository subscriptionRepo;
	private FeatureRepository featureRepo;
	private ModelMapper modelMapper;

	@Autowired
	public SubscriptionService(SubscriptionRepository subscriptionRepo, FeatureRepository featureRepo,
			ModelMapper mapper) {
		super();
		this.subscriptionRepo = subscriptionRepo;
		this.featureRepo = featureRepo;
		this.modelMapper = mapper;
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
		if (subsreqDto.getDurationDays() == null) {
			throw new SubscriptionMissingFieldException("Duration days is required");
		}
		if (subsreqDto.getDurationDays() < 1) {
			throw new SubscriptionMissingFieldException("Duration must be at least 1 day");
		}
		if (subsreqDto.getMaxUsers() == null) {
			throw new SubscriptionMissingFieldException("Max users is required");
		}
		if (subsreqDto.getMaxUsers() < 1) {
			throw new SubscriptionMissingFieldException("Max users must be at least 1");
		}
		if (subsreqDto.getMaxBranches() == null) {
			throw new SubscriptionMissingFieldException("Max branches is required");
		}
		if (subsreqDto.getMaxBranches() < 1) {
			throw new SubscriptionMissingFieldException("Max branches must be at least 1");
		}
		if (subsreqDto.getTrialDays() != null && subsreqDto.getTrialDays() < 0) {
			throw new SubscriptionMissingFieldException("Trial days cannot be negative");
		}

		if (subscriptionRepo.existsByName(subsreqDto.getName())) {
			throw new SubscriptionAlreadyExistsException(subsreqDto.getName() + " Subscription already exists");
		}

		Subscription subscriptionENTITY = new Subscription();
		subscriptionENTITY.setName(subsreqDto.getName());
		subscriptionENTITY.setPrice(subsreqDto.getPrice());
		subscriptionENTITY.setDescription(subsreqDto.getDescription());
		subscriptionENTITY.setDurationDays(subsreqDto.getDurationDays());
		subscriptionENTITY.setIsActive(subsreqDto.getIsActive());
		subscriptionENTITY.setMaxBranches(subsreqDto.getMaxBranches());
		subscriptionENTITY.setMaxUsers(subsreqDto.getMaxUsers());
		subscriptionENTITY.setTrialDays(subsreqDto.getTrialDays());

		List<SubscriptionFeature> lisOfSUBsFeature = new ArrayList<>();
		
		if (subsreqDto.getFeatureIds() != null) {
			for (Integer featureId : subsreqDto.getFeatureIds()) {
				Feature featureOpt = featureRepo.findById(featureId)
						.orElseThrow(() -> new com.restaurant.pos.CustomException.FeatureNotFoundException("Feature with ID " + featureId + " not found"));
				
				SubscriptionFeature subscriptionFeature = new SubscriptionFeature();
				subscriptionFeature.setSubscription(subscriptionENTITY);
				subscriptionFeature.setFeature(featureOpt);
				subscriptionFeature.setEnabled(true);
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
		if (subscriptionRepo.findByIsActiveTrue() == null) {
			throw new SubscriptionNotFoundException("Not yet Subscription created");
		}

		List<Subscription> subsfromDB = subscriptionRepo.findByIsActiveTrue();

		List<SubscriptionResponseDto> listSubsDto = new ArrayList<SubscriptionResponseDto>();
		for (Subscription EachSubs : subsfromDB) {
			SubscriptionResponseDto subscriptionResponseDto = modelMapper.map(EachSubs, SubscriptionResponseDto.class);
			listSubsDto.add(subscriptionResponseDto);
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

		subscriptionRepo.deleteById(subsId);
		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage(subscriptionEntity.getName() + " Subscription Successfully Deleted");
		response.setStatusCode(200);
		return response;
	}

	@Override
	public SubscriptionResponseDto getSubscriptionById(Integer subsId) {
		Subscription subscription = subscriptionRepo.findById(subsId)
				.orElseThrow(() -> new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found"));
		return modelMapper.map(subscription, SubscriptionResponseDto.class);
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
		if (subsreqDto.getDurationDays() == null) {
			throw new SubscriptionMissingFieldException("Duration days is required");
		}
		if (subsreqDto.getDurationDays() < 1) {
			throw new SubscriptionMissingFieldException("Duration must be at least 1 day");
		}
		if (subsreqDto.getMaxUsers() == null) {
			throw new SubscriptionMissingFieldException("Max users is required");
		}
		if (subsreqDto.getMaxUsers() < 1) {
			throw new SubscriptionMissingFieldException("Max users must be at least 1");
		}
		if (subsreqDto.getMaxBranches() == null) {
			throw new SubscriptionMissingFieldException("Max branches is required");
		}
		if (subsreqDto.getMaxBranches() < 1) {
			throw new SubscriptionMissingFieldException("Max branches must be at least 1");
		}
		if (subsreqDto.getTrialDays() != null && subsreqDto.getTrialDays() < 0) {
			throw new SubscriptionMissingFieldException("Trial days cannot be negative");
		}

		Subscription subscriptionENTITY = subscriptionRepo.findById(subsId)
				.orElseThrow(() -> new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found"));

		// Check if name is being changed and if it already exists
		if (!subscriptionENTITY.getName().equals(subsreqDto.getName()) && subscriptionRepo.existsByName(subsreqDto.getName())) {
			throw new SubscriptionAlreadyExistsException(subsreqDto.getName() + " Subscription already exists");
		}

		subscriptionENTITY.setName(subsreqDto.getName());
		subscriptionENTITY.setPrice(subsreqDto.getPrice());
		subscriptionENTITY.setDescription(subsreqDto.getDescription());
		subscriptionENTITY.setDurationDays(subsreqDto.getDurationDays());
		subscriptionENTITY.setIsActive(subsreqDto.getIsActive());
		subscriptionENTITY.setMaxBranches(subsreqDto.getMaxBranches());
		subscriptionENTITY.setMaxUsers(subsreqDto.getMaxUsers());
		subscriptionENTITY.setTrialDays(subsreqDto.getTrialDays());

		// Update features
		if (subsreqDto.getFeatureIds() != null) {
			// Clear old features to let orphan removal or cascade handle deletion if configured
			// Or we just clear and re-add. Since it's CascadeType.ALL, clearing and adding might work if orphanRemoval=true.
			// The safest way is to clear the collection and add new ones.
			if (subscriptionENTITY.getSubscriptionFeature() != null) {
				subscriptionENTITY.getSubscriptionFeature().clear();
			} else {
				subscriptionENTITY.setSubscriptionFeature(new ArrayList<>());
			}

			for (Integer featureId : subsreqDto.getFeatureIds()) {
				Feature featureOpt = featureRepo.findById(featureId)
						.orElseThrow(() -> new com.restaurant.pos.CustomException.FeatureNotFoundException("Feature with ID " + featureId + " not found"));
				
				SubscriptionFeature subscriptionFeature = new SubscriptionFeature();
				subscriptionFeature.setSubscription(subscriptionENTITY);
				subscriptionFeature.setFeature(featureOpt);
				subscriptionFeature.setEnabled(true);
				subscriptionENTITY.getSubscriptionFeature().add(subscriptionFeature);
			}
		}

		subscriptionRepo.save(subscriptionENTITY);

		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage("Subscription Updated Successfully");
		response.setStatusCode(200);
		return response;
	}

}
