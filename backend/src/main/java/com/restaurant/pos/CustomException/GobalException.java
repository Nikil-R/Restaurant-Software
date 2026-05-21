package com.restaurant.pos.CustomException;

import java.net.BindException;
import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.restaurant.pos.RequestDto.MessageResponse;
import com.restaurant.pos.ResponseDto.CategoryResponseWithMessDto;
import com.restaurant.pos.ResponseDto.DineInResponseWithMessDto;
import com.restaurant.pos.ResponseDto.FoodItemResponseWithMessDto;
import com.restaurant.pos.ResponseDto.ImageUploadResponseExceptionWithMessDto;
import com.restaurant.pos.ResponseDto.OrderItemResponseDto;
import com.restaurant.pos.ResponseDto.OrdersMessResponseDto;
import com.restaurant.pos.ResponseDto.ShiftResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.StaffResponseWithMessageDto;
import com.restaurant.pos.ResponseDto.SubscriptionResponseMessDto;
import com.restaurant.pos.ResponseDto.TenantResponsewthMessDto;

@RestControllerAdvice
public class GobalException {

	@ExceptionHandler(DineInTableIsNotFoundException.class)
	public ResponseEntity<DineInResponseWithMessDto> handleDineInTableException(DineInTableIsNotFoundException ex) {
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<DineInResponseWithMessDto>(response, HttpStatus.NOT_FOUND);
	}

	// Thrown when DINE_IN order is placed without selecting a table first
	@ExceptionHandler(DineInTableNotSelectedException.class)
	public ResponseEntity<DineInResponseWithMessDto> handleDineInTableNotSelectedException(DineInTableNotSelectedException ex) {
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(400);
		return new ResponseEntity<DineInResponseWithMessDto>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(CategoryNotFoundException.class)
	public ResponseEntity<CategoryResponseWithMessDto> handleCategoryNotFoundException(CategoryNotFoundException ex) {
		CategoryResponseWithMessDto response = new CategoryResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<CategoryResponseWithMessDto>(response, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(CategoryHasFoodItemsException.class)
	public ResponseEntity<CategoryResponseWithMessDto> handleCategoryHasFoodItemsException(
			CategoryHasFoodItemsException ex) {
		CategoryResponseWithMessDto response = new CategoryResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(400); // Bad Request or 409 Conflict as requested. The user didn't specify code, 400
									// is fine. Let's use 400.
		return new ResponseEntity<CategoryResponseWithMessDto>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(FoodItemNotFoundException.class)
	public ResponseEntity<FoodItemResponseWithMessDto> handleFoodItemNotFoundException(FoodItemNotFoundException ex) {
		FoodItemResponseWithMessDto response = new FoodItemResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<FoodItemResponseWithMessDto>(response, HttpStatus.NOT_FOUND);
	}

	// Thrown when required fields like category, name, price, mrp or type are missing
	@ExceptionHandler(FoodItemMissingFieldException.class)
	public ResponseEntity<FoodItemResponseWithMessDto> handleFoodItemMissingFieldException(FoodItemMissingFieldException ex) {
		FoodItemResponseWithMessDto response = new FoodItemResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(400);
		return new ResponseEntity<FoodItemResponseWithMessDto>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(ImageDeleteException.class)
	public ResponseEntity<FoodItemResponseWithMessDto> handleInvalidImageFormatException(
			InvalidImageFormatException ex) {
		FoodItemResponseWithMessDto response = new FoodItemResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<FoodItemResponseWithMessDto>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(FoodItemAlreadyExistsException.class)
	public ResponseEntity<FoodItemResponseWithMessDto> handleFoodItemAlreadyExistsException(
			FoodItemAlreadyExistsException ex) {
		FoodItemResponseWithMessDto foodItemResponseWithMessDto = new FoodItemResponseWithMessDto();
		foodItemResponseWithMessDto.setMessage(ex.getMessage());
		foodItemResponseWithMessDto.setStatus(404);
		return new ResponseEntity<FoodItemResponseWithMessDto>(foodItemResponseWithMessDto, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(ImageUploadException.class)
	public ResponseEntity<ImageUploadResponseExceptionWithMessDto> handleImageUploadException(ImageUploadException ex) {
		ImageUploadResponseExceptionWithMessDto imageUploadResponsedto = new ImageUploadResponseExceptionWithMessDto();
		imageUploadResponsedto.setMessage(ex.getMessage());
		imageUploadResponsedto.setStatus(404);
		return new ResponseEntity<ImageUploadResponseExceptionWithMessDto>(imageUploadResponsedto,
				HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(StaffNotFoundException.class)
	public ResponseEntity<StaffResponseWithMessageDto> handleStaffNotFoundException(StaffNotFoundException ex) {
		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<StaffResponseWithMessageDto>(response, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(StaffAlreadyExistsException.class)
	public ResponseEntity<StaffResponseWithMessageDto> handleStaffAlreadyExistsException(
			StaffAlreadyExistsException ex) {
		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage(ex.getMessage());
		response.setStatus(409);
		return new ResponseEntity<StaffResponseWithMessageDto>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(StaffPhoneNumberAlreadyExistsException.class)
	public ResponseEntity<StaffResponseWithMessageDto> handleStaffPhoneNumberAlreadyExistsException(
			StaffPhoneNumberAlreadyExistsException ex) {
		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage(ex.getMessage());
		response.setStatus(409);
		return new ResponseEntity<StaffResponseWithMessageDto>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(PhoneWrongException.class)
	public ResponseEntity<StaffResponseWithMessageDto> handlePhoneWrongException(PhoneWrongException ex) {
		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
		response.setMessage(ex.getMessage());
		response.setStatus(400);
		return new ResponseEntity<StaffResponseWithMessageDto>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(ShiftNotFoundException.class)
	public ResponseEntity<ShiftResponseWithMessageDto> handleShiftNotFoundException(ShiftNotFoundException ex) {
		ShiftResponseWithMessageDto response = new ShiftResponseWithMessageDto();
		response.setMessage(ex.getMessage());
		response.setStatus(404);
		return new ResponseEntity<ShiftResponseWithMessageDto>(response, HttpStatus.NOT_FOUND);
	}

//	@ExceptionHandler(DataIntegrityViolationException.class)
//	public ResponseEntity<StaffResponseWithMessageDto> handleDataIntegrityViolationException(
//			DataIntegrityViolationException ex) {
//		StaffResponseWithMessageDto response = new StaffResponseWithMessageDto();
//		response.setMessage("A unique database constraint was violated. (e.g. This email is already in use!)");
//		response.setStatus(409);
//		return new ResponseEntity<StaffResponseWithMessageDto>(response, HttpStatus.CONFLICT);
//	}

	@ExceptionHandler(PaymentNotDoneException.class)
	public ResponseEntity<OrdersMessResponseDto> handlePaymentNotDoneException(PaymentNotDoneException ex) {
		OrdersMessResponseDto orderMessDto = new OrdersMessResponseDto();
		orderMessDto.setMessage(ex.getMessage());
		orderMessDto.setStatusCode(404);
		return new ResponseEntity<OrdersMessResponseDto>(orderMessDto, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(OrderItemNotFoundException.class)
	public ResponseEntity<OrderItemResponseDto> handelOrderItemException(OrderItemNotFoundException ex) {
		OrderItemResponseDto response = new OrderItemResponseDto();
		response.setMessage(ex.getMessage());
		response.setStatusCode(404);
		return new ResponseEntity<OrderItemResponseDto>(response, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(TableAlreadyOccupiedException.class)
	public ResponseEntity<DineInResponseWithMessDto> handleTableAlreadyOccupiedException(TableAlreadyOccupiedException ex) {
		DineInResponseWithMessDto response = new DineInResponseWithMessDto();
		response.setMessage(ex.getMessage());
		response.setStatus(409); // Conflict
		return new ResponseEntity<DineInResponseWithMessDto>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(InvalidLoginException.class)
	public ResponseEntity<com.restaurant.pos.RequestDto.MessageResponse> handleInvalidLoginException(InvalidLoginException ex) {
		com.restaurant.pos.RequestDto.MessageResponse response = new com.restaurant.pos.RequestDto.MessageResponse(401, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
	}

	@ExceptionHandler(UnauthorizedSuperAdminAccessException.class)
	public ResponseEntity<com.restaurant.pos.RequestDto.MessageResponse> handleUnauthorizedSuperAdminAccessException(UnauthorizedSuperAdminAccessException ex) {
		com.restaurant.pos.RequestDto.MessageResponse response = new com.restaurant.pos.RequestDto.MessageResponse(401, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
	}

	@ExceptionHandler(InvalidOldPasswordException.class)
	public ResponseEntity<com.restaurant.pos.RequestDto.MessageResponse> handleInvalidOldPasswordException(InvalidOldPasswordException ex) {
		com.restaurant.pos.RequestDto.MessageResponse response = new com.restaurant.pos.RequestDto.MessageResponse(400, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(EmailAlreadyExistsException.class)
	public ResponseEntity<com.restaurant.pos.RequestDto.MessageResponse> handleEmailAlreadyExistsException(EmailAlreadyExistsException ex) {
		com.restaurant.pos.RequestDto.MessageResponse response = new com.restaurant.pos.RequestDto.MessageResponse(409, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(RoleNotFoundException.class)
	public ResponseEntity<com.restaurant.pos.RequestDto.MessageResponse> handleRoleNotFoundException(RoleNotFoundException ex) {
		com.restaurant.pos.RequestDto.MessageResponse response = new com.restaurant.pos.RequestDto.MessageResponse(400, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}

	// This handler intercepts Spring's internal Binding errors.
	// When the DTO expects an Enum (like Role) but receives an invalid string (like "Store_Manger" with a typo),
	// Spring fails to convert it and immediately throws a BindException BEFORE reaching our service logic.
	// This handler catches that early crash, checks if it was caused by the 'role' field failing to map,
	// and returns our clean, custom error message instead of Spring's default trace.
	@ExceptionHandler(BindException.class)
	public ResponseEntity<MessageResponse> handleBindException(org.springframework.validation.BindException ex) {
		for (FieldError error : ex.getFieldErrors()) {
			if ("role".equals(error.getField()) && "typeMismatch".equals(error.getCode())) {
				String badValue = error.getRejectedValue() != null ? error.getRejectedValue().toString() : "null";
				MessageResponse response = new MessageResponse(400, "Role '" + badValue + "' is not a valid role.");
				return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
			}
		}
		MessageResponse response = new MessageResponse(400, "Validation Error: " + ex.getAllErrors().get(0).getDefaultMessage());
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(SubscriptionAlreadyExistsException.class)
	public ResponseEntity<SubscriptionResponseMessDto> handleSubscriptionAlreadyExitsException(SubscriptionAlreadyExistsException ex) {
		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage(ex.getMessage());
		response.setStatusCode(409); // Conflict
		return new ResponseEntity<SubscriptionResponseMessDto>(response, HttpStatus.CONFLICT);
	}
	
	@ExceptionHandler(SubscriptionNotFoundException.class)
	public ResponseEntity<SubscriptionResponseMessDto> SubscriptionNotFoundException(SubscriptionNotFoundException ex) {
		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage(ex.getMessage());
		response.setStatusCode(404); // Not Found
		return new ResponseEntity<SubscriptionResponseMessDto>(response, HttpStatus.NOT_FOUND);
	}

	
	@ExceptionHandler(TenantNotFoundException.class)
	public ResponseEntity<TenantResponsewthMessDto> handleTenantNotException(TenantNotFoundException ex) {
		TenantResponsewthMessDto response = new TenantResponsewthMessDto();
		response.setMessage(ex.getMessage());
		response.setStatusCode(404);
		return new ResponseEntity<TenantResponsewthMessDto>(response, HttpStatus.NOT_FOUND);
	}

	@ExceptionHandler(GstNumberAlreadyExistsException.class)
	public ResponseEntity<MessageResponse> handleGstNumberAlreadyExistsException(GstNumberAlreadyExistsException ex) {
		MessageResponse response = new MessageResponse(409, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(FssaiNumberAlreadyExistsException.class)
	public ResponseEntity<MessageResponse> handleFssaiNumberAlreadyExistsException(FssaiNumberAlreadyExistsException ex) {
		MessageResponse response = new MessageResponse(409, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(TenantMissingFieldException.class)
	public ResponseEntity<MessageResponse> handleTenantMissingFieldException(TenantMissingFieldException ex) {
		MessageResponse response = new MessageResponse(400, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}


	@ExceptionHandler(SaPaymentMissingFieldException.class)
	public ResponseEntity<MessageResponse> handleSaPaymentMissingFieldException(SaPaymentMissingFieldException ex) {
		MessageResponse response = new MessageResponse(400, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(PaymentAmountMismatchException.class)
	public ResponseEntity<MessageResponse> handlePaymentAmountMismatchException(PaymentAmountMismatchException ex) {
		MessageResponse response = new MessageResponse(400, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(SubscriptionMissingFieldException.class)
	public ResponseEntity<SubscriptionResponseMessDto> handleSubscriptionMissingFieldException(SubscriptionMissingFieldException ex) {
		SubscriptionResponseMessDto response = new SubscriptionResponseMessDto();
		response.setMessage(ex.getMessage());
		response.setStatusCode(400);
		return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(TransactionIdAlreadyExistsException.class)
	public ResponseEntity<MessageResponse> handleTransactionIdAlreadyExistsException(TransactionIdAlreadyExistsException ex) {
		MessageResponse response = new MessageResponse(409, ex.getMessage());
		return new ResponseEntity<>(response, HttpStatus.CONFLICT);
	}

	@ExceptionHandler(OutOfStockException.class)
	public ResponseEntity<OrdersMessResponseDto> handleOutOfStockException(OutOfStockException ex) {
		OrdersMessResponseDto response = new OrdersMessResponseDto();
		response.setMessage(ex.getMessage());
		response.setStatusCode(400);
		return new ResponseEntity<OrdersMessResponseDto>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(OrderProcessingException.class)
	public ResponseEntity<OrdersMessResponseDto> handleOrderProcessingException(OrderProcessingException ex) {
		OrdersMessResponseDto response = new OrdersMessResponseDto();
		response.setMessage(ex.getMessage());
		response.setStatusCode(400);
		return new ResponseEntity<OrdersMessResponseDto>(response, HttpStatus.BAD_REQUEST);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<OrdersMessResponseDto> handleDataIntegrityViolationException(DataIntegrityViolationException ex) {
		OrdersMessResponseDto response = new OrdersMessResponseDto();
		String message = ex.getRootCause() != null ? ex.getRootCause().getMessage() : ex.getMessage();
		
		if (message.contains("Cannot delete or update a parent row") && message.contains("foreign key constraint fails")) {
			response.setMessage("ACTION DENIED: Cannot delete or modify this item because it is referenced by existing orders or records.");
		} else if (message.contains("Duplicate entry")) {
			response.setMessage("CONFLICT: A record with this unique value already exists.");
		} else {
			response.setMessage("DATABASE ERROR: " + message);
		}
		
		response.setStatusCode(409);
		return new ResponseEntity<OrdersMessResponseDto>(response, HttpStatus.CONFLICT);
	}
}
