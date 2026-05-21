package com.restaurant.pos;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import com.restaurant.pos.CustomException.OutOfStockException;
import com.restaurant.pos.Enum.OrderType;
import com.restaurant.pos.Enum.PaymentMethod;
import com.restaurant.pos.Iservice.impl.OrdersServiceImpl;
import com.restaurant.pos.RequestDto.OrderItemRequestDto;
import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.repository.DineIn_Repository;
import com.restaurant.pos.repository.FoodItemRepository;
import com.restaurant.pos.repository.FoodItemVariantRepository;
import com.restaurant.pos.repository.OrderPaymentRepository;
import com.restaurant.pos.repository.OrdersRepository;

@ExtendWith(MockitoExtension.class)
public class OrdersServiceImplTest {

	@Mock
	private ModelMapper modelMapper;
	@Mock
	private OrdersRepository ordersRepo;
	@Mock
	private DineIn_Repository dineInRepo;
	@Mock
	private FoodItemRepository foodItemRepo;
	@Mock
	private OrderPaymentRepository orderPaymentRepo;
	@Mock
	private FoodItemVariantRepository foodItemVariantRepo;

	@InjectMocks
	private OrdersServiceImpl ordersService;

	@BeforeEach
	public void setUp() {
		// Mock dependency injection completed by @InjectMocks
	}

	@Test
	public void testCreateOrder_OutOfStockException_AlreadyZero() {
		OrdersRequestDto request = new OrdersRequestDto();
		request.setName("Customer");
		request.setPhoneNumber("9876543210");
		request.setOrderType(OrderType.TAKEAWAY);
		request.setPaymentMethod(PaymentMethod.CASH);

		OrderItemRequestDto itemReq = new OrderItemRequestDto();
		itemReq.setFoodItemId(1);
		itemReq.setQuantity(2);
		List<OrderItemRequestDto> items = new ArrayList<>();
		items.add(itemReq);
		request.setOrderItemReqdtos(items);

		FoodItem food = new FoodItem();
		food.setFoodItemId(1);
		food.setName("Chicken Pizza");
		food.setPrice(200.0);
		food.setMrp(250.0);
		food.setStockQuantity(0.0); // Already out of stock
		food.setLowStockAlertQuantity(2.0);

		when(foodItemRepo.findById(1)).thenReturn(Optional.of(food));

		OutOfStockException exception = assertThrows(OutOfStockException.class, () -> {
			ordersService.createOrder(request);
		});

		assertTrue(exception.getMessage().contains("OUT OF STOCK"));
		assertTrue(exception.getMessage().contains("Chicken Pizza"));
	}

	@Test
	public void testCreateOrder_OutOfStockException_InsufficientStock() {
		OrdersRequestDto request = new OrdersRequestDto();
		request.setName("Customer");
		request.setPhoneNumber("9876543210");
		request.setOrderType(OrderType.TAKEAWAY);
		request.setPaymentMethod(PaymentMethod.CASH);

		OrderItemRequestDto itemReq = new OrderItemRequestDto();
		itemReq.setFoodItemId(1);
		itemReq.setQuantity(5); // Requesting 5
		List<OrderItemRequestDto> items = new ArrayList<>();
		items.add(itemReq);
		request.setOrderItemReqdtos(items);

		FoodItem food = new FoodItem();
		food.setFoodItemId(1);
		food.setName("Chicken Pizza");
		food.setPrice(200.0);
		food.setMrp(250.0);
		food.setStockQuantity(3.0); // Only 3 left
		food.setLowStockAlertQuantity(1.0);

		when(foodItemRepo.findById(1)).thenReturn(Optional.of(food));

		OutOfStockException exception = assertThrows(OutOfStockException.class, () -> {
			ordersService.createOrder(request);
		});

		assertTrue(exception.getMessage().contains("OUT OF STOCK"));
		assertTrue(exception.getMessage().contains("Chicken Pizza"));
	}
}
