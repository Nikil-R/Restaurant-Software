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

export const orderService = {
  createOrder: async (orderData: OrdersRequestDto) => {
    return apiCall(API_ENDPOINTS.ORDERS, {
      method: 'POST',
      body: orderData,
    });
  },
};
