package com.restaurant.pos.Iservice;

import java.util.List;

import com.restaurant.pos.RequestDto.SubscriptionRequestDto;
import com.restaurant.pos.ResponseDto.SubscriptionListResponseDto;
import com.restaurant.pos.ResponseDto.SubscriptionResponseDto;
import com.restaurant.pos.ResponseDto.SubscriptionResponseMessDto;

public interface ISubscriptionService {

	SubscriptionResponseMessDto createSubscriptions(SubscriptionRequestDto reqDto);
	SubscriptionListResponseDto getAllSubscription();
	SubscriptionResponseDto getSubscriptionById(Integer subsId);
	SubscriptionResponseMessDto updateSubscription(Integer subsId, SubscriptionRequestDto reqDto);
	SubscriptionResponseMessDto deleteSubscription(Integer subsId);
}
