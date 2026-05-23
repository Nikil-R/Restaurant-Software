// ========================================
// API Configuration & Helper Functions
// ========================================

// Base URL Configuration
const getBaseUrl = () => {
  try {
    return (import.meta as any).env?.VITE_API_BASE_URL || 'http://15.206.117.213:8083'
  } catch (e) {
    return 'http://15.206.117.213:8083'
  }
}

const BASE_URL = getBaseUrl().replace(/\/+$/, '')

const API_PREFIX = '/nanoApp/api'
const API_VERSION = '/v1'

// ========================================
// API Endpoints
// ========================================
export const API_ENDPOINTS = {
  // Auth Endpoints
  AUTH: {
    LOGIN: `${BASE_URL}${API_PREFIX}/auth${API_VERSION}/admin/login`,
    SIGNUP: `${BASE_URL}${API_PREFIX}/auth${API_VERSION}/admin/signup`,
    LOGOUT: `${BASE_URL}${API_PREFIX}/auth${API_VERSION}/admin/logout`,
    VERIFY_TOKEN: `${BASE_URL}${API_PREFIX}/auth${API_VERSION}/admin/verify`,
    FORGOT_PASSWORD: `${BASE_URL}/nanoApp/api/app/forgot-password`,
    VERIFY_OTP: `${BASE_URL}/nanoApp/api/app/verify-otp-only`,
    RESET_PASSWORD: `${BASE_URL}/nanoApp/api/app/reset-password-with-token`,
  },
  CATEGORIES: `${BASE_URL}${API_PREFIX}${API_VERSION}/categories`,
  FOOD_ITEMS: `${BASE_URL}${API_PREFIX}${API_VERSION}/food-items`,
  TABLES: `${BASE_URL}/nanoApp/dineIn`,
  STAFF: `${BASE_URL}${API_PREFIX}${API_VERSION}/staff`,
  SHIFTS: `${BASE_URL}${API_PREFIX}${API_VERSION}/shifts`,
  ORDERS: `${BASE_URL}${API_PREFIX}/orders`,
}

// ========================================
// HTTP Header Configuration
// ========================================
const getHeaders = (includeAuth = true) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  // Add authorization token if it exists
  if (includeAuth) {
    const token = localStorage.getItem('authToken')
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
  }

  return headers
}

// ========================================
// Generic API Call Function
// ========================================
interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: Record<string, any> | FormData | null
  includeAuth?: boolean
}

export const apiCall = async (
  url: string,
  options: ApiRequestOptions = {}
) => {
  const {
    method = 'GET',
    body = null,
    includeAuth = true,
  } = options

  try {
    // Determine if body is FormData
    const isFormData = body instanceof FormData

    // Prepare headers - don't set Content-Type for FormData (browser sets it with boundary)
    const headers: Record<string, string> = {}
    if (!isFormData) {
      headers['Content-Type'] = 'application/json'
    }

    // Add auth token if available
    if (includeAuth) {
      const token = localStorage.getItem('authToken')
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }

    const response = await fetch(url, {
      method,
      headers,
      body: isFormData ? body : (body ? JSON.stringify(body) : undefined),
    })

    const responseText = await response.text()
    let data: any = {}
    
    try {
      data = responseText ? JSON.parse(responseText) : {}
    } catch (e) {
      data = { message: responseText }
    }

    if (!response.ok) {
      throw {
        status: response.status,
        message: data.message || `API request failed with status ${response.status}`,
        data,
      }
    }

    return {
      success: true,
      data,
      status: response.status,
    }
  } catch (error: any) {
    console.error('API Error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
      status: error.status,
      data: error.data,
    }
  }
}

// ========================================`
// Authentication API Functions
// ========================================
export const authAPI = {
  login: async (identifier: string, password: string) => {
    return apiCall(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: { identifier, password },
      includeAuth: false,
    })
  },

  signup: async (email: string, password: string, name: string) => {
    return apiCall(API_ENDPOINTS.AUTH.SIGNUP, {
      method: 'POST',
      body: { email, password, name },
      includeAuth: false,
    })
  },

  logout: async () => {
    return apiCall(API_ENDPOINTS.AUTH.LOGOUT, {
      method: 'POST',
    })
  },

  verifyToken: async () => {
    return apiCall(API_ENDPOINTS.AUTH.VERIFY_TOKEN, {
      method: 'GET',
    })
  },
}

// ========================================
// Forgot Password API Functions
// ========================================
export const forgotPasswordAPI = {
  // Step 1: send OTP to email
  sendOTP: (email: string) =>
    apiCall(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { method: 'POST', body: { email }, includeAuth: false }),

  // Step 2: verify OTP → response contains resetToken
  verifyOTP: (email: string, otp: string) =>
    apiCall(API_ENDPOINTS.AUTH.VERIFY_OTP, { method: 'POST', body: { email, otp }, includeAuth: false }),

  // Step 3: reset password using the resetToken returned from step 2
  resetPassword: (resetToken: string, newPassword: string) =>
    apiCall(API_ENDPOINTS.AUTH.RESET_PASSWORD, { method: 'POST', body: { resetToken, newPassword }, includeAuth: false }),
}

// ========================================
// Category API Functions
// ========================================
export const categoryAPI = {
  create: async (category: any) => {
    return apiCall(API_ENDPOINTS.CATEGORIES, {
      method: 'POST',
      body: category,
    })
  },

  getAll: async () => {
    return apiCall(API_ENDPOINTS.CATEGORIES, {
      method: 'GET',
    })
  },

  getById: async (id: number | string) => {
    return apiCall(`${API_ENDPOINTS.CATEGORIES}/${id}`, {
      method: 'GET',
    })
  },

  update: async (id: number | string, category: any) => {
    return apiCall(`${API_ENDPOINTS.CATEGORIES}/${id}`, {
      method: 'PUT',
      body: category,
    })
  },

  delete: async (id: number | string) => {
    return apiCall(`${API_ENDPOINTS.CATEGORIES}/${id}`, {
      method: 'DELETE',
    })
  },

  updateDisplayOrder: async (id: number | string, displayOrder: number) => {
    return apiCall(`${API_ENDPOINTS.CATEGORIES}/${id}/${displayOrder}`, {
      method: 'PATCH',
    })
  },
}

// ========================================
// Food Item API Functions
// ========================================
export const foodItemAPI = {
  create: async (foodItem: Record<string, any> | FormData) => {
    return apiCall(API_ENDPOINTS.FOOD_ITEMS, {
      method: 'POST',
      body: foodItem,
    })
  },

  getAll: async () => {
    return apiCall(API_ENDPOINTS.FOOD_ITEMS, {
      method: 'GET',
    })
  },

  getById: async (id: number | string) => {
    return apiCall(`${API_ENDPOINTS.FOOD_ITEMS}/${id}`, {
      method: 'GET',
    })
  },

  update: async (id: number | string, foodItem: Record<string, any> | FormData) => {
    return apiCall(`${API_ENDPOINTS.FOOD_ITEMS}/${id}`, {
      method: 'PUT',
      body: foodItem,
    })
  },

  delete: async (id: number | string) => {
    return apiCall(`${API_ENDPOINTS.FOOD_ITEMS}/${id}`, {
      method: 'DELETE',
    })
  },
}

// ========================================
// Food Item Variant API Functions
// ========================================
export const foodItemVariantAPI = {
  create: async (foodItemId: number | string, variant: Record<string, any>) => {
    return apiCall(`${API_ENDPOINTS.FOOD_ITEMS}/${foodItemId}/variants`, {
      method: 'POST',
      body: variant,
    })
  },

  update: async (variantId: number | string, variant: Record<string, any>) => {
    return apiCall(`${API_ENDPOINTS.FOOD_ITEMS}/variants/${variantId}`, {
      method: 'PUT',
      body: variant,
    })
  },

  delete: async (variantId: number | string) => {
    return apiCall(`${API_ENDPOINTS.FOOD_ITEMS}/variants/${variantId}`, {
      method: 'DELETE',
    })
  },
}

// ========================================
// Table API Functions (DineInTable)
// ========================================
export const tableAPI = {
  create: async (table: { name: string }) => {
    return apiCall(API_ENDPOINTS.TABLES, {
      method: 'POST',
      body: table,
    })
  },

  getAll: async () => {
    return apiCall(API_ENDPOINTS.TABLES, {
      method: 'GET',
    })
  },

  delete: async (id: number | string) => {
    return apiCall(`${API_ENDPOINTS.TABLES}/${id}`, {
      method: 'DELETE',
    })
  },
}

// ========================================
// Staff API Functions
// ========================================
export const staffAPI = {
  create: async (staffData: FormData) => {
    return apiCall(API_ENDPOINTS.STAFF, {
      method: 'POST',
      body: staffData,
    })
  },

  getAll: async () => {
    return apiCall(API_ENDPOINTS.STAFF, {
      method: 'GET',
    })
  },

  getById: async (id: number | string) => {
    return apiCall(`${API_ENDPOINTS.STAFF}/${id}`, {
      method: 'GET',
    })
  },

  // PUT /staff/:id — JSON body only (no file)
  update: async (id: number | string, data: Record<string, any>) => {
    return apiCall(`${API_ENDPOINTS.STAFF}/${id}`, {
      method: 'PUT',
      body: data,
    })
  },

  // PATCH /staff/:id/avatar — multipart file upload
  updateAvatar: async (id: number | string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return apiCall(`${API_ENDPOINTS.STAFF}/${id}/avatar`, {
      method: 'PATCH',
      body: formData,
    })
  },

  delete: async (id: number | string) => {
    return apiCall(`${API_ENDPOINTS.STAFF}/${id}`, {
      method: 'DELETE',
    })
  },
}

// ========================================
// Shift API Functions
// ========================================
export const shiftAPI = {
  getAll: async () => {
    return apiCall(API_ENDPOINTS.SHIFTS, {
      method: 'GET',
    })
  },
}

// ========================================
// Export Base URL for Reference
// ========================================
export { BASE_URL, API_PREFIX, API_VERSION }
