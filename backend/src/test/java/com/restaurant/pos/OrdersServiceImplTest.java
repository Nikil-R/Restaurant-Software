package com.restaurant.pos;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;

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
import com.restaurant.pos.CustomException.OrderProcessingException;
import com.restaurant.pos.Enum.OrderStatus;
import com.restaurant.pos.Enum.OrderType;
import com.restaurant.pos.Enum.PaymentMethod;
import com.restaurant.pos.Iservice.impl.OrdersServiceImpl;
import com.restaurant.pos.RequestDto.OrderItemRequestDto;
import com.restaurant.pos.RequestDto.OrderStatusUpdateDto;
import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.ResponseDto.OrdersMessResponseDto;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.entity.FoodItemVariant;
import com.restaurant.pos.entity.OrderItem;
import com.restaurant.pos.entity.Orders;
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
		org.springframework.test.util.ReflectionTestUtils.setField(ordersService, "taxPercentage", 0.0);
	}

	// ── Out-of-Stock Tests ─────────────────────────────────────────────────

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

	// ── Status Transition Tests ────────────────────────────────────────────

	@Test
	public void testUpdateOrderStatus_AcceptedToPreparing() {
		Orders order = new Orders();
		order.setOrderId(1);
		order.setStatus(OrderStatus.ACCEPTED);

		when(ordersRepo.findById(1)).thenReturn(Optional.of(order));

		OrderStatusUpdateDto dto = new OrderStatusUpdateDto();
		dto.setStatus(OrderStatus.PREPARING);

		OrdersMessResponseDto response = ordersService.updateOrderStatus(1, dto);

		assertEquals(OrderStatus.PREPARING, order.getStatus());
		assertEquals(200, response.getStatusCode());
	}

	@Test
	public void testUpdateOrderStatus_AcceptedToCancel_RestoresStock() {
		FoodItem food = new FoodItem();
		food.setFoodItemId(1);
		food.setName("Idli");
		food.setStockQuantity(8.0); // stock after deduction during order creation

		OrderItem orderItem = new OrderItem();
		orderItem.setFoodItem(food);
		orderItem.setQuantity(2); // 2 were ordered

		Orders order = new Orders();
		order.setOrderId(1);
		order.setStatus(OrderStatus.ACCEPTED);
		order.setOrderItems(List.of(orderItem));

		when(ordersRepo.findById(1)).thenReturn(Optional.of(order));

		OrderStatusUpdateDto dto = new OrderStatusUpdateDto();
		dto.setStatus(OrderStatus.CANCEL);

		OrdersMessResponseDto response = ordersService.updateOrderStatus(1, dto);

		// Stock should be restored: 8 + 2 = 10
		assertEquals(10.0, food.getStockQuantity());
		assertEquals(OrderStatus.REJECTED, order.getStatus());
		assertEquals(200, response.getStatusCode());
	}

	@Test
	public void testUpdateOrderStatus_PreparingToReady() {
		Orders order = new Orders();
		order.setOrderId(1);
		order.setStatus(OrderStatus.PREPARING);

		when(ordersRepo.findById(1)).thenReturn(Optional.of(order));

		OrderStatusUpdateDto dto = new OrderStatusUpdateDto();
		dto.setStatus(OrderStatus.READY);

		ordersService.updateOrderStatus(1, dto);

		assertEquals(OrderStatus.READY, order.getStatus());
	}

	@Test
	public void testUpdateOrderStatus_ReadyToServed() {
		Orders order = new Orders();
		order.setOrderId(1);
		order.setStatus(OrderStatus.READY);

		when(ordersRepo.findById(1)).thenReturn(Optional.of(order));

		OrderStatusUpdateDto dto = new OrderStatusUpdateDto();
		dto.setStatus(OrderStatus.SERVED);

		ordersService.updateOrderStatus(1, dto);

		assertEquals(OrderStatus.SERVED, order.getStatus());
	}

	@Test
	public void testUpdateOrderStatus_InvalidTransition_AcceptedToServed() {
		Orders order = new Orders();
		order.setOrderId(1);
		order.setStatus(OrderStatus.ACCEPTED);

		when(ordersRepo.findById(1)).thenReturn(Optional.of(order));

		OrderStatusUpdateDto dto = new OrderStatusUpdateDto();
		dto.setStatus(OrderStatus.SERVED);

		RuntimeException exception = assertThrows(RuntimeException.class, () -> {
			ordersService.updateOrderStatus(1, dto);
		});

		assertTrue(exception.getMessage().contains("Invalid status transition"));
	}

	@Test
	public void testUpdateOrderStatus_InvalidTransition_ReadyToPreparing() {
		Orders order = new Orders();
		order.setOrderId(1);
		order.setStatus(OrderStatus.READY);

		when(ordersRepo.findById(1)).thenReturn(Optional.of(order));

		OrderStatusUpdateDto dto = new OrderStatusUpdateDto();
		dto.setStatus(OrderStatus.PREPARING);

		RuntimeException exception = assertThrows(RuntimeException.class, () -> {
			ordersService.updateOrderStatus(1, dto);
		});

		assertTrue(exception.getMessage().contains("Invalid status transition"));
	}

	@Test
	public void testUpdateOrderStatus_RejectedToPreparing_ThrowsOrderProcessingException() {
		Orders order = new Orders();
		order.setOrderId(1);
		order.setStatus(OrderStatus.REJECTED);

		when(ordersRepo.findById(1)).thenReturn(Optional.of(order));

		OrderStatusUpdateDto dto = new OrderStatusUpdateDto();
		dto.setStatus(OrderStatus.PREPARING);

		OrderProcessingException exception = assertThrows(OrderProcessingException.class, () -> {
			ordersService.updateOrderStatus(1, dto);
		});

		assertEquals("You cannot process the rejected order to prepare", exception.getMessage());
	}

	@Test
	public void testCreateOrder_WithoutVariant_BillsFromFoodItem() {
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
		food.setName("Burgers");
		food.setPrice(150.0);
		food.setMrp(180.0);
		food.setStockQuantity(10.0);
		food.setLowStockAlertQuantity(2.0);

		when(foodItemRepo.findById(1)).thenReturn(Optional.of(food));
		when(ordersRepo.save(any(Orders.class))).thenAnswer(invocation -> {
			Orders savedOrder = invocation.getArgument(0);
			assertEquals(300.0, savedOrder.getSubTotal());
			assertEquals(300.0, savedOrder.getTotalAmount());
			assertEquals(0.0, savedOrder.getTotalTax());
			return savedOrder;
		});

		OrdersMessResponseDto response = ordersService.createOrder(request);

		assertEquals(201, response.getStatusCode());
		assertEquals("Order Created successFully", response.getMessage());
	}

	@Test
	public void testCreateOrder_WithVariant_BillsFromVariant() {
		OrdersRequestDto request = new OrdersRequestDto();
		request.setName("Customer");
		request.setPhoneNumber("9876543210");
		request.setOrderType(OrderType.TAKEAWAY);
		request.setPaymentMethod(PaymentMethod.CASH);

		OrderItemRequestDto itemReq = new OrderItemRequestDto();
		itemReq.setVariantId(5);
		itemReq.setQuantity(3);
		List<OrderItemRequestDto> items = new ArrayList<>();
		items.add(itemReq);
		request.setOrderItemReqdtos(items);

		FoodItem food = new FoodItem();
		food.setFoodItemId(1);
		food.setName("Burgers");
		food.setPrice(150.0);
		food.setMrp(180.0);
		food.setStockQuantity(10.0);
		food.setLowStockAlertQuantity(2.0);

		FoodItemVariant variant = new FoodItemVariant();
		variant.setId(5);
		variant.setVariantValue("Double Cheese");
		variant.setPrice(220.0);
		variant.setMrp(250.0);
		variant.setFoodItem(food);

		when(foodItemVariantRepo.findById(5)).thenReturn(Optional.of(variant));
		when(ordersRepo.save(any(Orders.class))).thenAnswer(invocation -> {
			Orders savedOrder = invocation.getArgument(0);
			assertEquals(660.0, savedOrder.getSubTotal());
			assertEquals(660.0, savedOrder.getTotalAmount());
			return savedOrder;
		});

		OrdersMessResponseDto response = ordersService.createOrder(request);

		assertEquals(201, response.getStatusCode());
		assertEquals("Order Created successFully", response.getMessage());
	}
}
