package com.restaurant.pos.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.restaurant.pos.Iservice.IFeatureService;
import com.restaurant.pos.RequestDto.FeatureRequestDto;
import com.restaurant.pos.ResponseDto.FeatureListResponseDto;
import com.restaurant.pos.ResponseDto.FeatureResponseDto;
import com.restaurant.pos.ResponseDto.FeatureResponsewithMessDto;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/features")
public class FeatureController {

	private IFeatureService featureService;

	@Autowired
	public FeatureController(IFeatureService featureService) {
		this.featureService = featureService;
	}

	@PostMapping
	public ResponseEntity<FeatureResponsewithMessDto> createFeature(@Valid @RequestBody FeatureRequestDto reqDto) {
		return new ResponseEntity<>(featureService.createFeature(reqDto), HttpStatus.CREATED);
	}

	@GetMapping
	public ResponseEntity<FeatureListResponseDto> getAllFeatures() {
		return new ResponseEntity<>(featureService.getAllFeatures(), HttpStatus.OK);
	}

	@GetMapping("/{id}")
	public ResponseEntity<FeatureResponseDto> getFeatureById(@PathVariable("id") Integer id) {
		return new ResponseEntity<>(featureService.getFeatureById(id), HttpStatus.OK);
	}

	@PutMapping("/{id}")
	public ResponseEntity<FeatureResponsewithMessDto> updateFeature(@PathVariable("id") Integer id,
			@Valid @RequestBody FeatureRequestDto reqDto) {
		return new ResponseEntity<>(featureService.updateFeature(id, reqDto), HttpStatus.OK);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<FeatureResponsewithMessDto> deleteFeature(@PathVariable("id") Integer id) {
		return new ResponseEntity<>(featureService.deleteFeature(id), HttpStatus.OK);
	}

}
