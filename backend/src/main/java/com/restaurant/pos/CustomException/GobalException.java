package com.restaurant.pos.CustomException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;

@RestControllerAdvice
public class GobalException {

	@ExceptionHandler(DineInTableIsNotFoundException.class)
	public ResponseEntity<DineInResponseWithMessDto> handleDineInTableException(DineInTableIsNotFoundException ex) {
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<DineInResponseWithMessDto>(response, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(CategoryNotFoundException.class)
	public ResponseEntity<DineInResponseWithMessDto> handleCategoryNotFoundException(CategoryNotFoundException ex) {
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(FoodItemNotFoundException.class)
	public ResponseEntity<DineInResponseWithMessDto> handleFoodItemNotFoundException(FoodItemNotFoundException ex) {
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(InvalidImageFormatException.class)
	public ResponseEntity<DineInResponseWithMessDto> handleInvalidImageFormatException(InvalidImageFormatException ex) {
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(400);
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}
}
