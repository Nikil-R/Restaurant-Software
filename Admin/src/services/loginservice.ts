// ========================================
// Login Service - Authentication & Routing
// ========================================

import { authAPI } from '../utils/api'

// ========================================
// Validation Functions
// ========================================
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^[0-9]{10,15}$/
  return phoneRegex.test(phone.replace(/[\s\-()]/g, ''))
}

const isValidIdentifier = (identifier: string): boolean => {
  return isValidEmail(identifier) || isValidPhoneNumber(identifier)
}

// ========================================
// Types & Interfaces
// ========================================
interface LoginCredentials {
  identifier: string
  password: string
}

interface AuthUser {
  id?: string
  email?: string
  name: string
  role: string
  token: string
  avatarUrl?: string
  initials?: string
}

interface LoginResponse {
  success: boolean
  message?: string
  data?: AuthUser
  error?: string
}

// ========================================
// Local Storage Keys
// ========================================
const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  IS_LOGGED_IN: 'isAdminLoggedIn',
  USER_ROLE: 'userRole',
  LAST_LOGIN: 'lastLogin',
}

// ========================================
// Login Service
// ========================================
class LoginService {
  /**
   * Login user with credentials
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    // Validate identifier (email or phone)
    if (!credentials.identifier || !credentials.password) {
      return {
        success: false,
        message: 'Please enter email/phone and password',
      }
    }

    if (!isValidIdentifier(credentials.identifier)) {
      return {
        success: false,
        message: 'Please enter a valid email address or phone number',
      }
    }

    if (!credentials.password || credentials.password.trim().length < 4) {
      return {
        success: false,
        message: 'Password must be at least 4 characters',
      }
    }

    try {
      const result = await authAPI.login(credentials.identifier, credentials.password)

      if (result.success && result.data?.token) {
        // Enhance data with identifier if email is missing
        const userData = { ...result.data }
        if (!userData.email && isValidEmail(credentials.identifier)) {
          userData.email = credentials.identifier
        }

        // Store token and user data
        this.storeAuthData(userData)
        
        return {
          success: true,
          message: 'Login successful',
          data: userData,
        }
      } else {
        // result.error contains the real backend message (e.g. "Login Restricted: off-shift",
        // "Error: Email is incorrect", "Bad credentials", etc.)
        const backendMessage =
          result.error ||
          result.data?.message ||
          result.data?.data?.message ||
          'Login failed. Please check your credentials.'
        return {
          success: false,
          message: backendMessage,
          error: result.error,
        }
      }
    } catch (error: any) {
      // Forward the backend message if available, otherwise show a connection error
      const msg = error.message || error.data?.message || 'Connection error. Please try again.'
      return {
        success: false,
        message: msg,
        error: error.message,
      }
    }
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Clear auth data regardless of API response
      this.clearAuthData()
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getToken()
    const isLoggedIn = localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN)
    return !!(token && isLoggedIn === 'true')
  }

  /**
   * Get stored auth token
   */
  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)
  }

  /**
   * Get stored user data
   */
  getUserData(): Partial<AuthUser> | null {
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA)
    return userData ? JSON.parse(userData) : null
  }

  /**
   * Verify if token is still valid
   */
  async verifyToken(): Promise<boolean> {
    try {
      if (!this.getToken()) {
        return false
      }

      const result = await authAPI.verifyToken()
      return result.success
    } catch (error) {
      console.error('Token verification error:', error)
      return false
    }
  }

  /**
   * Store auth data in localStorage
   */
  private storeAuthData(user: AuthUser): void {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, user.token)
    localStorage.setItem(
      STORAGE_KEYS.USER_DATA,
      JSON.stringify({
        id: user.id,
        email: user.email,
        name: user.name || user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        initials: user.initials,
      })
    )
    localStorage.setItem(STORAGE_KEYS.USER_ROLE, user.role)
    localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true')
    localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, new Date().toISOString())
  }

  /**
   * Clear all auth data
   */
  private clearAuthData(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER_DATA)
    localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN)
    localStorage.removeItem(STORAGE_KEYS.LAST_LOGIN)
  }

  /**
   * Get last login time
   */
  getLastLogin(): string | null {
    return localStorage.getItem(STORAGE_KEYS.LAST_LOGIN)
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(): boolean {
    const token = this.getToken()
    if (!token) return true

    try {
      // Decode JWT payload (simple base64 decoding)
      const parts = token.split('.')
      if (parts.length !== 3) return true

      const payload = JSON.parse(atob(parts[1]))
      const now = Math.floor(Date.now() / 1000)
      
      return payload.exp < now
    } catch (error) {
      console.error('Error checking token expiration:', error)
      return true
    }
  }

  /**
   * Refresh token if needed
   */
  async refreshTokenIfNeeded(): Promise<boolean> {
    if (this.isTokenExpired()) {
      await this.logout()
      return false
    }
    return true
  }
}

// ========================================
// Route Guard & Navigation Service
// ========================================
class RoutingService {
  private loginService: LoginService

  constructor(loginService: LoginService) {
    this.loginService = loginService
  }

  /**
   * Check if route is protected
   */
  isProtectedRoute(path: string): boolean {
    const protectedRoutes = [
      '/dashboard',
      '/dashboard/billing-pos',
      '/dashboard/categories',
      '/dashboard/daily-sales',
      '/dashboard/food-products',
      '/dashboard/integrations',
      '/dashboard/inventory',
      '/dashboard/items-categories',
      '/dashboard/orders',
      '/dashboard/profit-loss',
      '/dashboard/reports',
      '/dashboard/settings',
      '/dashboard/staff',
      '/dashboard/taxes-payments',
      '/dashboard/monthly-sales',
      '/dashboard/yearly-sales',
    ]

    return protectedRoutes.includes(path)
  }

  /**
   * Check if user can access route
   */
  canAccessRoute(path: string): boolean {
    if (!this.isProtectedRoute(path)) {
      return true // Public routes are always accessible
    }

    return this.loginService.isAuthenticated()
  }

  /**
   * Get redirect path based on auth status
   */
  getRedirectPath(currentPath: string): string | null {
    if (currentPath === '/login' && this.loginService.isAuthenticated()) {
      // Already logged in, redirect to dashboard
      return '/dashboard'
    }

    if (this.isProtectedRoute(currentPath) && !this.loginService.isAuthenticated()) {
      // Trying to access protected route without auth, redirect to login
      return '/login'
    }

    // No redirect needed
    return null
  }

  /**
   * Get public routes (accessible without auth)
   */
  getPublicRoutes(): string[] {
    return ['/', '/login', '/signup', '/forgot-password']
  }

  /**
   * Get protected routes (requires auth)
   */
  getProtectedRoutes(): string[] {
    return [
      '/dashboard',
      '/dashboard/billing-pos',
      '/dashboard/categories',
      '/dashboard/daily-sales',
      '/dashboard/food-products',
      '/dashboard/integrations',
      '/dashboard/inventory',
      '/dashboard/items-categories',
      '/dashboard/orders',
      '/dashboard/profit-loss',
      '/dashboard/reports',
      '/dashboard/settings',
      '/dashboard/staff',
      '/dashboard/taxes-payments',
      '/dashboard/monthly-sales',
      '/dashboard/yearly-sales',
    ]
  }
}

// ========================================
// Authentication Context Management
// ========================================
class AuthContextManager {
  private loginService: LoginService
  private listeners: Set<(isAuthenticated: boolean) => void> = new Set()

  constructor(loginService: LoginService) {
    this.loginService = loginService
  }

  /**
   * Subscribe to auth state changes
   */
  subscribe(listener: (isAuthenticated: boolean) => void): () => void {
    this.listeners.add(listener)
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener)
    }
  }

  /**
   * Notify all listeners of auth state change
   */
  private notifyListeners(): void {
    const isAuthenticated = this.loginService.isAuthenticated()
    this.listeners.forEach(listener => listener(isAuthenticated))
  }

  /**
   * Handle login state change
   */
  onLoginSuccess(): void {
    this.notifyListeners()
  }

  /**
   * Handle logout state change
   */
  onLogoutSuccess(): void {
    this.notifyListeners()
  }

  /**
   * Get current auth state
   */
  getAuthState(): {
    isAuthenticated: boolean
    user: Partial<AuthUser> | null
    token: string | null
  } {
    return {
      isAuthenticated: this.loginService.isAuthenticated(),
      user: this.loginService.getUserData(),
      token: this.loginService.getToken(),
    }
  }
}

// ========================================
// Export Singleton Instances
// ========================================
const loginService = new LoginService()
const routingService = new RoutingService(loginService)
const authContextManager = new AuthContextManager(loginService)

export {
  loginService,
  routingService,
  authContextManager,
  LoginService,
  RoutingService,
  AuthContextManager,
  isValidEmail,
  isValidPhoneNumber,
  isValidIdentifier,
}

// ========================================
// Export Types
// ========================================
export type { LoginCredentials, AuthUser, LoginResponse }
