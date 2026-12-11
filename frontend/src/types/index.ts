export interface Product {
  id: string
  sku: string
  name: string
  category: string
  brand: string
  price: number
  stock: number
  status: string
  imageUrl?: string
  attributes: Record<string, string | number | boolean>
}

export interface AuthUser {
  token: string
  id: number
  username: string
  email: string
  role: string
}

export interface SendOtpResponse {
  sent: boolean
  deliveryMode: 'smtp' | 'simulation'
  expiryMinutes: number
  message: string
  demoOtp?: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface AiProductRecommendation {
  sku?: string
  name: string
  category: string
  brand?: string
  price: number
  reason: string
  specs: Record<string, string | number | boolean>
}

export interface RagCitation {
  source: string
  section: string
  score: number
  excerpt: string
}

export interface AiChatResponse {
  reply: string
  parsed_budget: number | null
  detected_purpose: string
  total_price: number
  remaining_budget: number | null
  compatibility_checks: string[]
  recommended_products: AiProductRecommendation[]
  rag_citations: RagCitation[]
  is_fallback: boolean
  llm_provider: string
}

export interface AiHealthStatus {
  status: string
  service: string
  knowledge_chunks: number
  llm_mode: string
}

export interface OrderItem {
  id: number
  productId: string
  productName: string
  unitPrice: { amount: number; currency: string }
  quantity: number
  subtotal: { amount: number; currency: string }
}

export interface Order {
  id: number
  orderCode: string
  customerId: number
  customerName: string
  customerEmail: string
  shippingAddress: string
  status: 'PENDING' | 'PAID' | 'CANCELLED' | string
  totalAmount: { amount: number; currency: string }
  notes?: string
  createdAt?: string
  items: OrderItem[]
}

export interface NotificationRecord {
  orderCode: string
  customerName: string
  customerEmail: string
  totalAmount: number
  message?: string
  sentAt?: string
}
