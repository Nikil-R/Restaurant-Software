import { apiCall } from '../utils/api';

export interface AddRestaurantPayload {
  restaurantName: string;
  email: string;
  phone: string;
  gstNumber: string;
  fssaiNumber: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  status: string; // PENDING, ACTIVE, SUSPENDED, CANCELLED, OVERDUE
  selectedSubscriptionId: number | null;
}

export interface TenantResponseDto {
  tenantId: number;
  restaurantName: string;
  ownerName: string;
  email: string;
  phone: string;
  gstNumber: string;
  fssaiNumber: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  status: string;
  isActive: boolean;
}

export interface TenantListResponseDto {
  message: string;
  statusCode: number;
  data: TenantResponseDto[];
}

export const restaurantService = {
  getAllRestaurants: async (): Promise<TenantListResponseDto> => {
    return apiCall('/nanoApp/tenants', { method: 'GET' });
  },

  addRestaurant: async (payload: AddRestaurantPayload) => {
    return apiCall('/nanoApp/tenants', {
      method: 'POST',
      body: payload,
    });
  },

  updateRestaurant: async (id: number, payload: AddRestaurantPayload) => {
    return apiCall(`/nanoApp/tenants/${id}`, {
      method: 'PUT',
      body: payload,
    });
  },

  deleteRestaurant: async (id: number) => {
    return apiCall(`/nanoApp/tenants/${id}`, {
      method: 'DELETE',
    });
  },
};

