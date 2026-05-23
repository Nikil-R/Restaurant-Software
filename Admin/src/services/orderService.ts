import { apiCall, API_ENDPOINTS } from '../utils/api';

export enum OrderType {
  DINE_IN = 'DINE_IN',
  TAKEAWAY = 'TAKEAWAY',
  DELIVERY = 'DELIVERY',
}

export enum PaymentMethod {
  CASH = 'CASH',
  UPI = 'UPI',
  CARD = 'CARD',
  SPLIT = 'SPLIT',
}

export enum OrderStatus {
  ACCEPTED = 'ACCEPTED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  SERVED = 'SERVED',
  CANCEL = 'CANCEL',
  REJECTED = 'REJECTED',
}

export enum AddressLabel {
  HOME = 'HOME',
  WORK = 'WORK',
}

export interface OrderItemRequestDto {
  foodItemId: number;
  quantity: number;
}

export interface OrdersRequestDto {
  orderType: OrderType;
  name: string;
  phoneNumber?: string;
  dineInId?: number;
  addressLabel?: AddressLabel;
  houseNo?: string;
  street?: string;
  area_name?: string;
  pincode?: number;
  paymentMethod: PaymentMethod;
  discount: number;
  orderStatus: OrderStatus;
  orderItemReqdtos: OrderItemRequestDto[];
}

export interface OrderFoodItemDto {
  foodItemId: number;
  foodName: string;
  foodItemPrice: number;
  quantity: number;
  total: number;
}

export interface OrderResponseDto {
  orderId: number;
  orderType: OrderType;
  name: string;
  phoneNumber?: string;
  addressLabel?: AddressLabel;
  houseNo?: string;
  street?: string;
  areaName?: string;
  pincode?: number;
  discount: number;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  subTotal: number;
  totalTax: number;
  taxPercentage: number;
  status: OrderStatus;
  createdAt: string;
  tableName?: string;
  orderItems: OrderFoodItemDto[];
}

export const orderService = {
  createOrder: async (orderData: OrdersRequestDto) => {
    return apiCall(API_ENDPOINTS.ORDERS, {
      method: 'POST',
      body: orderData,
    });
  },

  getTodaysOrders: async () => {
    return apiCall(`${API_ENDPOINTS.ORDERS}/today`, {
      method: 'GET',
    });
  },

  getAllOrders: async () => {
    return apiCall(`${API_ENDPOINTS.ORDERS}/all`, {
      method: 'GET',
    });
  },

  updateOrderStatus: async (orderId: number, status: OrderStatus) => {
    return apiCall(`${API_ENDPOINTS.ORDERS}/${orderId}/status`, {
      method: 'PUT',
      body: { status },
    });
  },

  updateOrder: async (orderId: number, orderData: OrdersRequestDto) => {
    return apiCall(`${API_ENDPOINTS.ORDERS}/${orderId}`, {
      method: 'PUT',
      body: orderData,
    });
  },
};
