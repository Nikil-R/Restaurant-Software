package com.restaurant.pos.Iservice;

import java.util.List;

import com.restaurant.pos.RequestDto.FeatureRequestDto;
import com.restaurant.pos.ResponseDto.FeatureListResponseDto;
import com.restaurant.pos.ResponseDto.FeatureResponseDto;
import com.restaurant.pos.ResponseDto.FeatureResponsewithMessDto;

public interface IFeatureService {

	FeatureResponsewithMessDto createFeature(FeatureRequestDto reqDto);
	FeatureListResponseDto getAllFeatures();
	FeatureResponseDto getFeatureById(Integer featureId);
	FeatureResponsewithMessDto updateFeature(Integer featureId, FeatureRequestDto reqDto);
	FeatureResponsewithMessDto deleteFeature(Integer featureId);
}
