package com.restaurant.pos.Iservice.impl;

//added the dateType of BEGdecimal in orderentity for dicount 
import java.math.BigDecimal;
import com.restaurant.pos.RequestDto.OrderPaymentRequestDto;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;
import com.restaurant.pos.CustomException.DineInTableIsNotFoundException;
import com.restaurant.pos.CustomException.DineInTableNotSelectedException;
import com.restaurant.pos.CustomException.FoodItemNotFoundException;
import com.restaurant.pos.CustomException.OrderItemNotFoundException;
import com.restaurant.pos.CustomException.PaymentNotDoneException;
import com.restaurant.pos.CustomException.OutOfStockException;
import com.restaurant.pos.CustomException.OrderProcessingException;
import com.restaurant.pos.Enum.DiscountType;
import com.restaurant.pos.Enum.OrderType;
import com.restaurant.pos.Iservice.IOrdersService;
import com.restaurant.pos.RequestDto.OrderItemRequestDto;
import com.restaurant.pos.RequestDto.OrderStatusUpdateDto;
import com.restaurant.pos.RequestDto.OrdersRequestDto;
import com.restaurant.pos.ResponseDto.OrderFoodItemDto;
import com.restaurant.pos.ResponseDto.OrderResponseDto;
import com.restaurant.pos.ResponseDto.OrdersMessResponseDto;
import java.time.LocalDateTime;
import java.time.LocalTime;
import com.restaurant.pos.entity.DineIn;
import com.restaurant.pos.entity.FoodItem;
import com.restaurant.pos.entity.OrderItem;
import com.restaurant.pos.entity.Orders;
import com.restaurant.pos.repository.DineIn_Repository;
import com.restaurant.pos.repository.FoodItemRepository;
import com.restaurant.pos.repository.OrdersRepository;
import com.restaurant.pos.repository.OrderPaymentRepository;
import com.restaurant.pos.entity.OrderPayment;
import com.restaurant.pos.entity.FoodItemVariant;
import com.restaurant.pos.repository.FoodItemVariantRepository;
import com.restaurant.pos.Enum.PaymentMethod;
import com.restaurant.pos.Enum.OrderStatus;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;

@Service
public class OrdersServiceImpl implements IOrdersService {

	private ModelMapper modelMapper;
	private OrdersRepository ordersRepo;
	private DineIn_Repository dineInRepo;
	private FoodItemRepository foodItemRepo;
	private OrderPaymentRepository orderPaymentRepo;
	private FoodItemVariantRepository foodItemVariantRepo;

	@Value("${tax.percentage:0.0}")
	private Double taxPercentage;

	@Autowired
	public OrdersServiceImpl(ModelMapper modelMapper, OrdersRepository ordersRepo, DineIn_Repository dineInRepo,
			FoodItemRepository foodItemRepo, OrderPaymentRepository orderPaymentRepo,
			FoodItemVariantRepository foodItemVariantRepo) {
		this.modelMapper = modelMapper;
		this.ordersRepo = ordersRepo;
		this.dineInRepo = dineInRepo;
		this.foodItemRepo = foodItemRepo;
		this.orderPaymentRepo = orderPaymentRepo;
		this.foodItemVariantRepo = foodItemVariantRepo;
	}

	@Override
	@Transactional
	public OrdersMessResponseDto createOrder(OrdersRequestDto orderRequestDto) {
		Orders order = new Orders();
		order.setName(orderRequestDto.getName());
		order.setPhoneNumber(orderRequestDto.getPhoneNumber());

		if (orderRequestDto.getOrderType() == OrderType.DINE_IN) {
			// If table selection is required (dineInId sent from frontend), validate it
			if (orderRequestDto.getDineInId() == null) {
				// Table selection is ON in frontend but none selected
				throw new DineInTableNotSelectedException(
						"Please select a Dine-In table first before adding items to the order.");
			}
			DineIn dineEntity = dineInRepo.findById(orderRequestDto.getDineInId())
					.orElseThrow(() -> new DineInTableIsNotFoundException(
							"DINE_table Not found: " + orderRequestDto.getDineInId() + " Try to add other DINETable"));
			order.setDineIn(dineEntity);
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

		// Holds food items whose stock needs to be saved after order loop
		List<FoodItem> updatedFoodItems = new ArrayList<>();

		// Accumulates low-stock warning messages to include in the response
		List<String> lowStockWarnings = new ArrayList<>();

		for (OrderItemRequestDto t : orderItemfromUser) {
			Integer food_itemId = t.getFoodItemId();
			Integer variant_id = t.getVariantId();
			Integer quantity = t.getQuantity();

			if (quantity <= 0) {
				throw new OrderItemNotFoundException("Quantity must be AtLeast One");
			}

			FoodItem foodEntity = null;
			FoodItemVariant variantEntity = null;

			if (variant_id != null) {
				variantEntity = foodItemVariantRepo.findById(variant_id)
						.orElseThrow(() -> new FoodItemNotFoundException("Food variant not found"));
				foodEntity = variantEntity.getFoodItem();
				if (foodEntity == null) {
					throw new FoodItemNotFoundException("Food item associated with variant not found");
				}
			} else {
				if (food_itemId == null) {
					throw new FoodItemNotFoundException("Either foodItemId or variantId is required");
				}
				foodEntity = foodItemRepo.findById(food_itemId)
						.orElseThrow(() -> new FoodItemNotFoundException("Food item not found"));
				
				if (foodEntity.getVariants() != null && !foodEntity.getVariants().isEmpty()) {
					variantEntity = foodEntity.getVariants().get(0);
				} else {
					variantEntity = new FoodItemVariant();
					variantEntity.setVariantValue("Regular");
					variantEntity.setPrice(foodEntity.getPrice());
					variantEntity.setMrp(foodEntity.getMrp());
					variantEntity.setFoodItem(foodEntity);
					variantEntity = foodItemVariantRepo.save(variantEntity);
				}
			}

			OrderItem orderItem = new OrderItem(); // orderItem
			orderItem.setFoodItem(foodEntity);
			orderItem.setFoodItemVariant(variantEntity);

			Double foodPrice = variantEntity.getPrice();
			orderItem.setFoodItemPrice(foodPrice);
			orderItem.setQuantity(quantity);
			orderItem.setOrderTable(order);

			Double itemTotal = quantity * foodPrice;
			orderItem.setTotal(itemTotal);

			subTotal = subTotal + itemTotal;
			lisorderItem.add(orderItem);

			// ── Stock Deduction & Out-of-Stock Validation ─────────────────
			Double currentStock = foodEntity.getStockQuantity();
			Double alertThreshold = foodEntity.getLowStockAlertQuantity();

			if (currentStock != null) {
				if (currentStock <= 0 || quantity > currentStock) {
					throw new OutOfStockException("OUT OF STOCK: '" + foodEntity.getName()
							+ "' is currently out of stock and cannot be fulfilled.");
				}

				Double newStock = currentStock - quantity;
				foodEntity.setStockQuantity(newStock);
				updatedFoodItems.add(foodEntity);

				if (newStock == 0) {
					// Dropped to exactly zero after this order
					lowStockWarnings.add("OUT OF STOCK: '" + foodEntity.getName()
							+ "' is now out of stock after this order.");
				} else if (alertThreshold != null && alertThreshold > 0 && newStock <= alertThreshold) {
					// alert if stock has reached or dropped below the configured threshold
					lowStockWarnings.add("LOW STOCK ALERT: '" + foodEntity.getName() + "' " + newStock + " units left");
				}
			}
		}

		order.setSubTotal(subTotal);
		order.setOrderItems(lisorderItem);

		if (orderRequestDto.getPaymentMethod() == null) {
			throw new PaymentNotDoneException("Pls select Payment Method");
		}

		order.setPaymentMethod(orderRequestDto.getPaymentMethod());

		// ── Discount Calculation ────────────────────────────────────────────────
		BigDecimal bdSubTotal = BigDecimal.valueOf(subTotal); // Financial precision starts here
		BigDecimal discountValue = orderRequestDto.getDiscount();
		DiscountType discountType = orderRequestDto.getDiscountType();

		if (discountValue == null) {
			discountValue = BigDecimal.ZERO;
		}
		if (discountType == null) {
			discountType = DiscountType.PERCENTAGE; // default fallback
		}

		BigDecimal discountAmount;

		if (discountType == DiscountType.PERCENTAGE) {
			// Cap at 100% to avoid negative totals
			if (discountValue.compareTo(BigDecimal.valueOf(100)) > 0) {
				discountValue = BigDecimal.valueOf(100);
			}
			// e.g. 40 → 0.40 → multiply by subtotal
			BigDecimal discountRate = discountValue.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
			discountAmount = bdSubTotal.multiply(discountRate).setScale(2, RoundingMode.HALF_UP);
		} else {
			// FLAT: discountValue is direct rupee amount (e.g. 100 means ₹100 off)
			// Cap flat discount so it doesn't exceed the subtotal
			if (discountValue.compareTo(bdSubTotal) > 0) {
				discountValue = bdSubTotal;
			}
			discountAmount = discountValue.setScale(2, RoundingMode.HALF_UP);
		}

		// Subtract discount from subtotal
		BigDecimal discountedSubTotal = bdSubTotal.subtract(discountAmount);
		if (discountedSubTotal.compareTo(BigDecimal.ZERO) < 0) {
			discountedSubTotal = BigDecimal.ZERO;
		}

		// Calculate Tax ON THE DISCOUNTED SUBTOTAL
		BigDecimal bdTaxPercentage = BigDecimal.valueOf(this.taxPercentage);
		BigDecimal bdTaxAmount = discountedSubTotal.multiply(bdTaxPercentage).divide(BigDecimal.valueOf(100), 2,
				RoundingMode.HALF_UP);

		BigDecimal bdGrandTotal = discountedSubTotal.add(bdTaxAmount);

		order.setDiscountValue(discountValue);
		order.setDiscountType(discountType);
		order.setTotalAmount(bdGrandTotal.doubleValue());
		order.setTotalTax(bdTaxAmount.doubleValue());
		order.setTaxPercentage(this.taxPercentage);

		// Logic for SPLIT payment and OrderStatus mapping
		if (orderRequestDto.getPaymentMethod() == PaymentMethod.SPLIT) {
			List<OrderPaymentRequestDto> paymentDtos = orderRequestDto.getPayments();
			if (paymentDtos == null || paymentDtos.isEmpty()) {
				throw new PaymentNotDoneException("Split payment details missing");
			}

			double totalPaid = paymentDtos.stream().mapToDouble(p -> p.getAmount()).sum();
			// Rounding to 2 decimal places to avoid precision issues
			double roundedPaid = Math.round(totalPaid * 100.0) / 100.0;
			double roundedGrandTotal = Math.round(bdGrandTotal.doubleValue() * 100.0) / 100.0;

			if (roundedPaid < roundedGrandTotal) {
				double remaining = Math.round((roundedGrandTotal - roundedPaid) * 100.0) / 100.0;
				throw new PaymentNotDoneException("Underpayment: Paid ₹" + roundedPaid + " but total is ₹"
						+ roundedGrandTotal + ". Remaining ₹" + remaining + " still needs to be paid.");
			}

			if (roundedPaid > roundedGrandTotal) {
				double excess = Math.round((roundedPaid - roundedGrandTotal) * 100.0) / 100.0;
				throw new PaymentNotDoneException("Overpayment: Paid ₹" + roundedPaid + " but total is ₹"
						+ roundedGrandTotal + ". Please reduce payment by ₹" + excess + ".");
			}

			List<OrderPayment> orderPayments = new ArrayList<>();
			for (OrderPaymentRequestDto pDto : paymentDtos) {
				OrderPayment op = new OrderPayment();
				op.setPaymentMethod(pDto.getMethod());
				op.setAmount(pDto.getAmount());
				op.setOrder(order);
				orderPayments.add(op);
			}
			order.setPayments(orderPayments);
			order.setStatus(OrderStatus.PAID); // Automatically mark as PAID for split
		} else {
			// Backend enforces ACCEPTED as the initial status — never trust client value
			order.setStatus(OrderStatus.ACCEPTED);
		}

		ordersRepo.save(order);

		// Persist updated stock quantities for all touched food items
		if (!updatedFoodItems.isEmpty()) {
			foodItemRepo.saveAll(updatedFoodItems);
		}

		OrdersMessResponseDto response = new OrdersMessResponseDto();
		response.setMessage("Order Created successFully");
		response.setStatusCode(201);
		if (!lowStockWarnings.isEmpty()) {
			response.setLowStockWarning(String.join("; ", lowStockWarnings));
		}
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
		dto.setDiscountValue(order.getDiscountValue());
		dto.setDiscountType(order.getDiscountType());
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
				if (item.getFoodItemVariant() != null) {
					itemDto.setVariantId(item.getFoodItemVariant().getId());
					itemDto.setVariantName(item.getFoodItemVariant().getVariantValue());
				}
				itemDto.setFoodItemPrice(item.getFoodItemPrice());
				itemDto.setQuantity(item.getQuantity());
				itemDto.setTotal(item.getTotal());
				return itemDto;
			}).collect(Collectors.toList());
			dto.setOrderItems(items);
		}

		return dto;
	}

	@Override
	@Transactional
	public OrdersMessResponseDto processPayment(Integer orderId,
			List<com.restaurant.pos.RequestDto.OrderPaymentRequestDto> paymentDtos) {
		Orders order = ordersRepo.findById(orderId)
				.orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

		if (order.getStatus() == OrderStatus.PAID) {
			throw new RuntimeException("This order is already PAID.");
		}

		if (paymentDtos == null || paymentDtos.isEmpty()) {
			throw new PaymentNotDoneException("Payment details are missing.");
		}

		double totalPaid = paymentDtos.stream().mapToDouble(p -> p.getAmount()).sum();
		double roundedPaid = Math.round(totalPaid * 100.0) / 100.0;
		double roundedGrandTotal = Math.round(order.getTotalAmount() * 100.0) / 100.0;

		if (roundedPaid < roundedGrandTotal) {
			double remaining = Math.round((roundedGrandTotal - roundedPaid) * 100.0) / 100.0;
			throw new PaymentNotDoneException(
					"Total Paid: " + roundedPaid + ". Remaining balance to be paid: " + remaining);
		}

		List<OrderPayment> orderPayments = new ArrayList<>();
		for (com.restaurant.pos.RequestDto.OrderPaymentRequestDto pDto : paymentDtos) {
			OrderPayment op = new OrderPayment();
			op.setPaymentMethod(pDto.getMethod());
			op.setAmount(pDto.getAmount());
			op.setOrder(order);
			orderPayments.add(op);
		}

		order.setPayments(orderPayments);
		order.setPaymentMethod(PaymentMethod.SPLIT);
		order.setStatus(OrderStatus.PAID);

		ordersRepo.save(order);

		OrdersMessResponseDto response = new OrdersMessResponseDto();
		response.setMessage("Payment processed successfully. Order is now PAID.");
		response.setStatusCode(200);
		return response;
	}

	// ── Valid status transitions ─────────────────────────────────────────
	private static final Map<OrderStatus, Set<OrderStatus>> VALID_TRANSITIONS = Map.of(
		OrderStatus.ACCEPTED, Set.of(OrderStatus.PREPARING, OrderStatus.CANCEL, OrderStatus.REJECTED),
		OrderStatus.PREPARING, Set.of(OrderStatus.READY, OrderStatus.CANCEL),
		OrderStatus.READY, Set.of(OrderStatus.SERVED)
	);

	@Override
	@Transactional
	public OrdersMessResponseDto updateOrderStatus(Integer orderId, OrderStatusUpdateDto statusDto) {
		Orders order = ordersRepo.findById(orderId)
				.orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

		OrderStatus currentStatus = order.getStatus();
		OrderStatus newStatus = statusDto.getStatus();

		if (newStatus == null) {
			throw new RuntimeException("New status is required.");
		}

		// 1. If currently REJECTED and trying to transition to PREPARING (or any other status), throw custom exception
		if (currentStatus == OrderStatus.REJECTED) {
			throw new OrderProcessingException("You cannot process the rejected order to prepare");
		}

		if (currentStatus == OrderStatus.SERVED) {
			throw new OrderProcessingException("You cannot change the status of an order that has already been served");
		}

		// 2. Intercept Reject/Cancel on ACCEPTED status to save it as REJECTED
		if (currentStatus == OrderStatus.ACCEPTED && (newStatus == OrderStatus.CANCEL || newStatus == OrderStatus.REJECTED)) {
			newStatus = OrderStatus.REJECTED;
		}

		// Validate transition
		Set<OrderStatus> allowedNext = VALID_TRANSITIONS.get(currentStatus);
		if (allowedNext == null || !allowedNext.contains(newStatus)) {
			throw new RuntimeException("Invalid status transition: " + currentStatus + " -> " + newStatus
					+ ". Allowed transitions from " + currentStatus + ": "
					+ (allowedNext != null ? allowedNext : "none"));
		}

		// Restore stock when order is cancelled/rejected
		if (newStatus == OrderStatus.CANCEL || newStatus == OrderStatus.REJECTED) {
			List<OrderItem> orderItems = order.getOrderItems();
			if (orderItems != null && !orderItems.isEmpty()) {
				List<FoodItem> itemsToRestore = new ArrayList<>();
				for (OrderItem item : orderItems) {
					FoodItem foodItem = item.getFoodItem();
					if (foodItem != null && foodItem.getStockQuantity() != null) {
						foodItem.setStockQuantity(foodItem.getStockQuantity() + item.getQuantity());
						itemsToRestore.add(foodItem);
					}
				}
				if (!itemsToRestore.isEmpty()) {
					foodItemRepo.saveAll(itemsToRestore);
				}
			}
		}

		order.setStatus(newStatus);
		ordersRepo.save(order);

		OrdersMessResponseDto response = new OrdersMessResponseDto();
		response.setMessage("Order status updated: " + currentStatus + " -> " + newStatus);
		response.setStatusCode(200);
		return response;
	}

}

