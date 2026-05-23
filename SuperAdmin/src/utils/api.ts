// ========================================
// Super Admin API Layer
// ========================================
export const getBaseUrl = () => {
  return import.meta.env.VITE_API_BASE_URL || 'http://15.206.117.213:8083';
};

export async function apiCall(endpoint: string, options: RequestInit = {}) {
  const url = `${getBaseUrl()}${endpoint}`;
  const body = options.body;
  const isJsonBody =
    body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof Blob) && !(body instanceof URLSearchParams);
  const normalizedBody = isJsonBody ? JSON.stringify(body) : body;
  const token = localStorage.getItem('superAdminToken');
  const headers = {
    ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, { ...options, body: normalizedBody, headers });
  
  if (!response.ok) {
    let message = 'API request failed';
    try {
      const errData = await response.json();
      message = errData.message || message;
    } catch (e) {}
    throw new Error(message);
  }

  // Handle empty responses
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null;
  }

  return response.json();
}
