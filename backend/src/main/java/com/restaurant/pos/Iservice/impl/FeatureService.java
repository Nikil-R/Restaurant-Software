package com.restaurant.pos.Iservice.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.restaurant.pos.CustomException.FeatureAlreadyExistsException;
import com.restaurant.pos.CustomException.FeatureMissingFieldException;
import com.restaurant.pos.CustomException.FeatureNotFoundException;
import com.restaurant.pos.CustomException.SubscriptionNotFoundException;
import com.restaurant.pos.Iservice.IFeatureService;
import com.restaurant.pos.RequestDto.FeatureRequestDto;
import com.restaurant.pos.ResponseDto.FeatureListResponseDto;
import com.restaurant.pos.ResponseDto.FeatureResponseDto;
import com.restaurant.pos.ResponseDto.FeatureResponsewithMessDto;
import com.restaurant.pos.entity.Feature;
import com.restaurant.pos.entity.Subscription;
import com.restaurant.pos.entity.SubscriptionFeature;
import com.restaurant.pos.repository.FeatureRepository;
import com.restaurant.pos.repository.SubscriptionRepository;

@Service
public class FeatureService implements IFeatureService {

	private FeatureRepository featureRepo;
	private SubscriptionRepository subscriptionRepo;
	private ModelMapper modelMapper;

	@Autowired
	public FeatureService(FeatureRepository featureRepo, SubscriptionRepository subscriptionRepo,
			ModelMapper modelMapper) {
		this.featureRepo = featureRepo;
		this.subscriptionRepo = subscriptionRepo;
		this.modelMapper = modelMapper;
	}

	@Override
	public FeatureResponsewithMessDto createFeature(FeatureRequestDto reqDto) {
		// Validate required fields
		if (reqDto.getName() == null || reqDto.getName().trim().isEmpty()) {
			throw new FeatureMissingFieldException("Feature name is required");
		}
		if (reqDto.getName().length() > 100) {
			throw new FeatureMissingFieldException("Name must not exceed 100 characters");
		}
		if (reqDto.getCode() == null || reqDto.getCode().trim().isEmpty()) {
			throw new FeatureMissingFieldException("Feature code is required");
		}
		if (reqDto.getCode().length() > 100) {
			throw new FeatureMissingFieldException("Code must not exceed 100 characters");
		}
		if (reqDto.getSubscriptionIDs() == null || reqDto.getSubscriptionIDs().isEmpty()) {
			throw new FeatureMissingFieldException("Pls add AtLeast 1 Subscription");
		}

		if (featureRepo.existsByCode(reqDto.getCode())) {
			throw new FeatureAlreadyExistsException("Feature with code " + reqDto.getCode() + " already exists");
		}

		Feature feature = new Feature();
		feature.setName(reqDto.getName());
		feature.setCode(reqDto.getCode());
		feature.setDescription(reqDto.getDescription());
		feature.setIsActive(reqDto.getIsActive());

		List<SubscriptionFeature> lisOfSUBsFeature = new ArrayList<>();
		if (reqDto.getSubscriptionIDs() != null) {
			for (Integer subsId : reqDto.getSubscriptionIDs()) {
				Subscription subscriptionOpt = subscriptionRepo.findById(subsId).orElseThrow(
						() -> new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found"));

				SubscriptionFeature subscriptionFeature = new SubscriptionFeature();
				subscriptionFeature.setFeature(feature);
				subscriptionFeature.setSubscription(subscriptionOpt);
				subscriptionFeature.setEnabled(true);
				lisOfSUBsFeature.add(subscriptionFeature);
			}
		}
		feature.setSubscriptionFeature(lisOfSUBsFeature);

		featureRepo.save(feature);

		FeatureResponsewithMessDto response = new FeatureResponsewithMessDto();
		response.setMessage("Feature Created Successfully");
		response.setStatusCode(201);
		return response;
	}

	@Override
	public FeatureListResponseDto getAllFeatures() {
		List<Feature> features = featureRepo.findByIsActiveTrue();
		List<FeatureResponseDto> dtoList = new ArrayList<>();
		for (Feature f : features) {
			FeatureResponseDto dto = modelMapper.map(f, FeatureResponseDto.class);
			dtoList.add(dto);
		}

		FeatureListResponseDto response = new FeatureListResponseDto();
		response.setMessage("Features Fetched Successfully");
		response.setStatusCode(200);
		response.setData(dtoList);
		return response;
	}

	@Override
	public FeatureResponseDto getFeatureById(Integer featureId) {
		Feature feature = featureRepo.findById(featureId)
				.orElseThrow(() -> new FeatureNotFoundException("Feature with ID " + " not found"));

		if (feature.getIsActive() == null || !feature.getIsActive()) {
			throw new FeatureNotFoundException("Feature with Name " + feature.getName() + " is not available");
		}

		return modelMapper.map(feature, FeatureResponseDto.class);
	}

	@Override
	public FeatureResponsewithMessDto updateFeature(Integer featureId, FeatureRequestDto reqDto) {
		// Validate required fields
		if (reqDto.getName() == null || reqDto.getName().trim().isEmpty()) {
			throw new FeatureMissingFieldException("Feature name is required");
		}
		if (reqDto.getName().length() > 100) {
			throw new FeatureMissingFieldException("Name must not exceed 100 characters");
		}
		if (reqDto.getCode() == null || reqDto.getCode().trim().isEmpty()) {
			throw new FeatureMissingFieldException("Feature code is required");
		}
		if (reqDto.getCode().length() > 100) {
			throw new FeatureMissingFieldException("Code must not exceed 100 characters");
		}
		if (reqDto.getSubscriptionIDs() == null || reqDto.getSubscriptionIDs().isEmpty()) {
			throw new FeatureMissingFieldException("Pls add AtLeast 1 Subscription");
		}

		Feature feature = featureRepo.findById(featureId)
				.orElseThrow(() -> new FeatureNotFoundException("Feature with ID " + featureId + " not found"));

		// Check if code is being changed and if it already exists
		if (!feature.getCode().equals(reqDto.getCode()) && featureRepo.existsByCode(reqDto.getCode())) {
			throw new FeatureAlreadyExistsException("Feature with code " + reqDto.getCode() + " already exists");
		}

		feature.setName(reqDto.getName());
		feature.setCode(reqDto.getCode());
		feature.setDescription(reqDto.getDescription());
		feature.setIsActive(reqDto.getIsActive());

		if (reqDto.getSubscriptionIDs() != null) {
			if (feature.getSubscriptionFeature() != null) {
				feature.getSubscriptionFeature().clear();
			} else {
				feature.setSubscriptionFeature(new ArrayList<>());
			}

			for (Integer subsId : reqDto.getSubscriptionIDs()) {
				Subscription subscriptionOpt = subscriptionRepo.findById(subsId).orElseThrow(
						() -> new SubscriptionNotFoundException("Subscription with ID " + subsId + " not found"));

				SubscriptionFeature subscriptionFeature = new SubscriptionFeature();
				subscriptionFeature.setFeature(feature);
				subscriptionFeature.setSubscription(subscriptionOpt);
				subscriptionFeature.setEnabled(true);
				feature.getSubscriptionFeature().add(subscriptionFeature);
			}
		}

		featureRepo.save(feature);

		FeatureResponsewithMessDto response = new FeatureResponsewithMessDto();
		response.setMessage("Feature Updated Successfully");
		response.setStatusCode(200);
		return response;
	}

	@Override
	public FeatureResponsewithMessDto deleteFeature(Integer featureId) {
		Feature feature = featureRepo.findById(featureId)
				.orElseThrow(() -> new FeatureNotFoundException("Feature with ID " + featureId + " not found"));

		featureRepo.delete(feature);

		FeatureResponsewithMessDto response = new FeatureResponsewithMessDto();
		response.setMessage("Feature Deleted Successfully");
		response.setStatusCode(200);
		return response;
	}

}
