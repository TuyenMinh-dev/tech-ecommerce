import { FormEvent, useState } from 'react'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { formatVnd, orderApi } from '../services/api'
import { AuthUser, CartItem } from '../types'

interface CartDrawerProps {
  items: CartItem[]
  user: AuthUser | null
  onClose: () => void
  onUpdateQty: (sku: string, delta: number) => void
  onClearCart: () => void
  onOpenAuth: () => void
  onOrderCreated: () => void
}

export function CartDrawer({
  items,
  user,
  onClose,
  onUpdateQty,
  onClearCart,
  onOpenAuth,
  onOrderCreated,
}: CartDrawerProps) {
  const [address, setAddress] = useState('Đại học Công nghiệp Hà Nội, Bắc Từ Liêm, Hà Nội')
  const [notes, setNotes] = useState('Kiểm tra tương thích và đóng gói chống sốc')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) {
      onOpenAuth()
      return
    }
    if (items.length === 0) return

    setSubmitting(true)
    setFeedback(null)
    try {
      const order = await orderApi.create(user.token, {
        customerId: user.id,
        customerName: user.username,
        customerEmail: user.email || `${user.username}@haui.edu.vn`,
        shippingAddress: address.trim(),
        notes: notes.trim(),
        items: items.map((i) => ({
          productId: i.product.id || i.product.sku,
          productName: i.product.name,
          unitPrice: i.product.price,
          quantity: i.quantity,
        })),
      })
      onClearCart()
      setFeedback({
        type: 'success',
        text: `Đặt hàng thành công! Mã đơn: ${order.orderCode}. Sự kiện đã gửi sang RabbitMQ.`,
      })
      onOrderCreated()
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Đặt hàng thất bại.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div className="panel-title">
            <ShoppingBag size={18} color="#60a5fa" />
            Giỏ hàng ({items.reduce((s, i) => s + i.quantity, 0)} món)
          </div>
          <button className="btn btn-secondary" onClick={onClose} style={{ padding: 6 }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
          {feedback && (
            <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
              {feedback.text}
            </div>
          )}

          {items.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--muted)', paddingTop: 40 }}>
              Giỏ hàng đang trống. Hãy chọn linh kiện hoặc nhờ AI gợi ý cả bộ PC!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map(({ product, quantity }) => (
                <div key={product.sku} className="build-part-row">
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{product.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#60a5fa' }}>
                      {formatVnd(product.price)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: 5 }}
                      onClick={() => onUpdateQty(product.sku, -1)}
                    >
                      {quantity === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
                    </button>
                    <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 700 }}>
                      {quantity}
                    </span>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: 5 }}
                      onClick={() => onUpdateQty(product.sku, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <form
            onSubmit={handleCheckout}
            style={{ padding: 16, borderTop: '1px solid var(--border)' }}
          >
            <div className="field">
              <label>Địa chỉ giao hàng</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>
            <div className="field">
              <label>Ghi chú đơn hàng</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Tổng thanh toán:</span>
              <span className="price" style={{ fontSize: '1.2rem' }}>
                {formatVnd(total)}
              </span>
            </div>

            <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%' }}>
              {submitting
                ? 'Đang tạo đơn hàng...'
                : user
                  ? 'Đặt hàng ngay (JWT Secured)'
                  : 'Đăng nhập để đặt hàng'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
