import axios from 'axios';

const API_BASE_URL = 'http://localhost:8083/nanoApp/api/orders';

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
    try {
      const response = await axios.post(API_BASE_URL, orderData);
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Error creating order:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create order',
      };
    }
  },
};
