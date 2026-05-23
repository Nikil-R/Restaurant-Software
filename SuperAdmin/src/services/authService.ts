import { apiCall } from '../utils/api'

export interface LoginRequestDto {
  identifier: string
  password: string
}

export interface JwtResponse {
  token: string
  name?: string
  role?: string
  avatarUrl?: string
  initials?: string
}

export async function loginSuperAdmin(payload: LoginRequestDto): Promise<JwtResponse> {
  const response = await apiCall('/nanoApp/api/auth/v1/superadmin/login', {
    method: 'POST',
    body: payload,
  })
  return response
}

export default {
  loginSuperAdmin,
}
