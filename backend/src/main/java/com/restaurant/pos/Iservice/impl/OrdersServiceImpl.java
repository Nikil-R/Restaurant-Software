package com.restaurant.pos.Iservice.impl;
//added the dateType of BEGdecimal in orderentity for dicount 
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.restaurant.pos.CustomException.DineInTableIsNotFoundException;
import com.restaurant.pos.CustomException.FoodItemNotFoundException;
import com.restaurant.pos.CustomException.OrderItemNotFoundException;
import com.restaurant.pos.CustomException.PaymentNotDoneException;
import com.restaurant.pos.CustomException.TableAlreadyOccupiedException;
import com.restaurant.pos.Enum.OrderType;
import com.restaurant.pos.Iservice.IOrdersService;
import com.restaurant.pos.RequestDto.OrderItemRequestDto;
import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.ResponseDto.OrderFoodItemDto;
import com.restaurant.pos.ResponseDto.OrderResponseDto;
import com.restaurant.pos.ResponseDto.OrdersMessResponseDto;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.stream.Collectors;
import com.restaurant.pos.entity.DineIn;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.entity.OrderItem;
import com.restaurant.pos.entity.Orders;
import com.restaurant.pos.repository.DineIn_Repository;
import com.restaurant.pos.repository.FoodItemRepository;
import com.restaurant.pos.repository.OrdersRepository;
import org.springframework.beans.factory.annotation.Value;

@Service
public class OrdersServiceImpl implements IOrdersService {

	private ModelMapper modelMapper;
	private OrdersRepository ordersRepo;
	private DineIn_Repository dineInRepo;
	private FoodItemRepository foodItemRepo;

	@Value("${tax.percentage:0.0}")
	private Double taxPercentage;

	@Autowired
	public OrdersServiceImpl(ModelMapper modelMapper, OrdersRepository ordersRepo, DineIn_Repository dineInRepo,
			FoodItemRepository foodItemRepo) {
		this.modelMapper = modelMapper;
		this.ordersRepo = ordersRepo;
		this.dineInRepo = dineInRepo;
		this.foodItemRepo = foodItemRepo;
	}

	@Override
	@Transactional
	public OrdersMessResponseDto createOrder(OrdersRequestDto orderRequestDto) {
		Orders order = new Orders();
		order.setName(orderRequestDto.getName());
		order.setPhoneNumber(orderRequestDto.getPhoneNumber());

		if (orderRequestDto.getOrderType() == OrderType.DINE_IN) {
			if (orderRequestDto.getDineInId() != null) {
				DineIn dineEntity = dineInRepo.findById(orderRequestDto.getDineInId())
						.orElseThrow(() -> new DineInTableIsNotFoundException(
								"DINE_table Not found: " + orderRequestDto.getDineInId() + " Try to add other DINETable"));
				order.setDineIn(dineEntity);
			}
		} else if (orderRequestDto.getOrderType() == OrderType.DELIVERY) {
			order.setPincode(orderRequestDto.getPincode());
			order.setHouseNo(orderRequestDto.getHouseNo());
			order.setStreet(orderRequestDto.getStreet());
			order.setAreaName(orderRequestDto.getArea_name());
			order.setAddressLabel(orderRequestDto.getAddressLabel());
		} else if (orderRequestDto.getOrderType() == OrderType.TAKEAWAY) {
			// For takeaway, usually name is enough, which is already set
		}

		order.setOrderType(orderRequestDto.getOrderType());
		List<OrderItemRequestDto> orderItemfromUser = orderRequestDto.getOrderItemReqdtos();
//	Extract from OrderItemRequestDto foodItemID and Quantity--> user sends which foodID and quantity u create OrderItem 
//	& create and add into listOF OrderItem with extract foodPrice & calculate subTotal, then hand over to orderObject 
		Double subTotal = 0.0;

		if (orderItemfromUser == null || orderItemfromUser.isEmpty()) {
			throw new OrderItemNotFoundException("Cart is empty");
		}

		List<OrderItem> lisorderItem = new ArrayList<OrderItem>();

		for (OrderItemRequestDto t : orderItemfromUser) {
			Integer food_itemId = t.getFoodItemId();
			Integer quantity = t.getQuantity();

			FoodItem foodEntity = foodItemRepo.findById(food_itemId)
					.orElseThrow(() -> new FoodItemNotFoundException("Food item not found"));

			OrderItem orderItem = new OrderItem(); // orderItem
			if (quantity <= 0) {
				throw new OrderItemNotFoundException("Quantity must be AtLeast One");
			}

			orderItem.setFoodItem(foodEntity);

			Double foodPrice = foodEntity.getPrice();
			orderItem.setFoodItemPrice(foodPrice);
			orderItem.setQuantity(quantity);
			orderItem.setOrderTable(order);

			Double itemTotal = quantity * foodPrice;
			orderItem.setTotal(itemTotal);

			subTotal = subTotal + itemTotal;
			lisorderItem.add(orderItem);
		}

		order.setSubTotal(subTotal);
		order.setOrderItems(lisorderItem);

		if (orderRequestDto.getPaymentMethod() == null) {
			throw new PaymentNotDoneException("Pls select Payment Method");
		}

		order.setPaymentMethod(orderRequestDto.getPaymentMethod());

		// Financial calculations using BigDecimal for precision
		BigDecimal bdSubTotal = BigDecimal.valueOf(subTotal);

		// Handle Discount safely
		BigDecimal discountInWholeNumber = orderRequestDto.getDiscount();
		if (discountInWholeNumber == null) {
			discountInWholeNumber = BigDecimal.ZERO;
		}

		// Cap discount at 100% to prevent negative totals
		if (discountInWholeNumber.compareTo(BigDecimal.valueOf(100)) > 0) {
			discountInWholeNumber = BigDecimal.valueOf(100);
		}

		BigDecimal discountPercen = discountInWholeNumber.divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
		BigDecimal discountAmount = bdSubTotal.multiply(discountPercen);

		// Subtract discount and ensure it doesn't go below zero
		BigDecimal discountedSubTotal = bdSubTotal.subtract(discountAmount);
		if (discountedSubTotal.compareTo(BigDecimal.ZERO) < 0) {
			discountedSubTotal = BigDecimal.ZERO;
		}

		// Calculate Tax ON THE DISCOUNTED SUBTOTAL!
		BigDecimal bdTaxPercentage = BigDecimal.valueOf(this.taxPercentage);
		BigDecimal bdTaxAmount = discountedSubTotal.multiply(bdTaxPercentage).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

		BigDecimal bdGrandTotal = discountedSubTotal.add(bdTaxAmount); // discountedSubTotal + taxAmount

		order.setDiscount(discountInWholeNumber);
		order.setTotalAmount(bdGrandTotal.doubleValue());
		order.setTotalTax(bdTaxAmount.doubleValue());
		order.setTaxPercentage(this.taxPercentage);
		order.setStatus(orderRequestDto.getOrderStatus());

		ordersRepo.save(order);

		OrdersMessResponseDto response = new OrdersMessResponseDto();
		response.setMessage("Order Created successFully");
		response.setStatusCode(201);
		return response;
	}

	@Override
	public List<OrderResponseDto> getAllOrders() {
		List<Orders> orders = ordersRepo.findAll();
		return orders.stream().map(this::mapToOrderResponseDto).collect(Collectors.toList());
	}

	@Override
	public List<OrderResponseDto> getAllOrdersForToday() {
		LocalDateTime startOfDay = LocalDateTime.now().with(LocalTime.MIN);
		LocalDateTime endOfDay = LocalDateTime.now().with(LocalTime.MAX);
		List<Orders> orders = ordersRepo.findOrdersForToday(startOfDay, endOfDay);
		return orders.stream().map(this::mapToOrderResponseDto).collect(Collectors.toList());
	}

	private OrderResponseDto mapToOrderResponseDto(Orders order) {
		OrderResponseDto dto = new OrderResponseDto();
		dto.setOrderId(order.getOrderId());
		dto.setOrderType(order.getOrderType());
		dto.setName(order.getName());
		dto.setPhoneNumber(order.getPhoneNumber());
		dto.setAddressLabel(order.getAddressLabel());
		dto.setHouseNo(order.getHouseNo());
		dto.setStreet(order.getStreet());
		dto.setAreaName(order.getAreaName());
		dto.setPincode(order.getPincode());
		dto.setDiscount(order.getDiscount());
		dto.setPaymentMethod(order.getPaymentMethod());
		dto.setTotalAmount(order.getTotalAmount());
		dto.setSubTotal(order.getSubTotal());
		dto.setTotalTax(order.getTotalTax());
		dto.setTaxPercentage(order.getTaxPercentage());
		dto.setStatus(order.getStatus());
		dto.setCreatedAt(order.getCreated_at());

		if (order.getDineIn() != null) {
			dto.setTableName(order.getDineIn().getName());
		}

		if (order.getOrderItems() != null) {
			List<OrderFoodItemDto> items = order.getOrderItems().stream().map(item -> {
				OrderFoodItemDto itemDto = new OrderFoodItemDto();
				itemDto.setFoodItemId(item.getFoodItem() != null ? item.getFoodItem().getFoodItemId() : null);
				itemDto.setFoodName(item.getFoodItem() != null ? item.getFoodItem().getName() : "Unknown");
				itemDto.setFoodItemPrice(item.getFoodItemPrice());
				itemDto.setQuantity(item.getQuantity());
				itemDto.setTotal(item.getTotal());
				return itemDto;
			}).collect(Collectors.toList());
			dto.setOrderItems(items);
		}

		return dto;
	}

}
