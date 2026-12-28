import {
  AiChatResponse,
  AiHealthStatus,
  AuthUser,
  NotificationRecord,
  Order,
  Product,
  SendOtpResponse,
} from '../types'

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  })

  if (!res.ok) {
    let errMsg = `Lỗi HTTP ${res.status}`
    try {
      const errBody = await res.json()
      errMsg = errBody.error || errBody.message || errBody.detail || errMsg
    } catch {
      // ignore json parse failure
    }
    throw new Error(errMsg)
  }

  return res.json() as Promise<T>
}

export const formatVnd = (amount: number): string =>
  `${Math.round(amount).toLocaleString('vi-VN')} ₫`

export const catalogApi = {
  getAll: () => requestJson<Product[]>('/api/products'),
  create: (token: string, payload: Omit<Product, 'id'>) =>
    requestJson<Product>('/api/products', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  update: (token: string, id: string, payload: Partial<Product>) =>
    requestJson<Product>(`/api/products/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  remove: (token: string, id: string) =>
    fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => {
      if (!res.ok) throw new Error(`Lỗi HTTP ${res.status}`)
    }),
}

export const aiApi = {
  health: () => requestJson<AiHealthStatus>('/api/ai/health'),
  reloadKnowledge: (token: string) =>
    requestJson<{ status: string; knowledge_chunks: number }>('/api/ai/reload-knowledge', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),
  chat: (message: string, budget?: number, purpose?: string) =>
    requestJson<AiChatResponse>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        ...(budget ? { budget } : {}),
        ...(purpose ? { purpose } : {}),
      }),
    }),
}

export const authApi = {
  login: (username: string, password: string) =>
    requestJson<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  sendOtp: (email: string, purpose: 'REGISTER' | 'RESET_PASSWORD') =>
    requestJson<SendOtpResponse>('/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email, purpose }),
    }),
  register: (payload: {
    username: string
    password: string
    email: string
    fullName: string
    otpCode?: string
  }) =>
    requestJson<AuthUser>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  forgotPassword: (email: string) =>
    requestJson<SendOtpResponse>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email, purpose: 'RESET_PASSWORD' }),
    }),
  resetPassword: (payload: { email: string; otpCode: string; newPassword: string }) =>
    requestJson<{ success: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  changePassword: (token: string, payload: { currentPassword: string; newPassword: string }) =>
    requestJson<{ success: boolean; message: string }>('/api/auth/change-password', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
}

export const orderApi = {
  listByCustomer: (token: string, customerId?: number) => {
    const query = customerId ? `?customerId=${customerId}` : ''
    return requestJson<Order[]>(`/api/orders${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  },
  create: (
    token: string,
    payload: {
      customerId: number
      customerName: string
      customerEmail: string
      shippingAddress: string
      notes: string
      items: Array<{
        productId: string
        productName: string
        unitPrice: number
        quantity: number
      }>
    },
  ) =>
    requestJson<Order>('/api/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  pay: (token: string, orderId: number) =>
    requestJson<Order>(`/api/orders/${orderId}/pay`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    }),
  cancel: (token: string, orderId: number, reason: string) =>
    requestJson<Order>(`/api/orders/${orderId}/cancel`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reason }),
    }),
}

export const notificationApi = {
  list: () => requestJson<NotificationRecord[]>('/api/notifications'),
}
