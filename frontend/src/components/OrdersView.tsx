import { useEffect, useState } from 'react'
import { Bell, CreditCard, RefreshCw, XCircle } from 'lucide-react'
import { formatVnd, notificationApi, orderApi } from '../services/api'
import { AuthUser, NotificationRecord, Order } from '../types'

interface OrdersViewProps {
  user: AuthUser | null
  onOpenAuth: () => void
}

export function OrdersView({ user, onOpenAuth }: OrdersViewProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [notifications, setNotifications] = useState<NotificationRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const notifPromise = notificationApi.list().catch(() => [])
      const orderPromise = user
        ? orderApi.listByCustomer(user.token, user.role === 'ROLE_ADMIN' ? undefined : user.id)
        : Promise.resolve([])
      const [notifs, loadedOrders] = await Promise.all([notifPromise, orderPromise])
      setNotifications(notifs)
      setOrders(loadedOrders)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được dữ liệu đơn hàng.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [user?.token])

  const handlePay = async (orderId: number) => {
    if (!user) return
    try {
      await orderApi.pay(user.token, orderId)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Thanh toán thất bại')
    }
  }

  const handleCancel = async (orderId: number) => {
    if (!user) return
    try {
      await orderApi.cancel(user.token, orderId, 'Khách hủy từ giao diện web')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hủy đơn thất bại')
    }
  }

  return (
    <section className="ai-layout">
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Đơn hàng (Order Service - Tactical DDD)</div>
          <button className="btn btn-secondary" onClick={() => void loadData()} disabled={loading}>
            <RefreshCw size={15} />
            Làm mới
          </button>
        </div>

        <div className="build-sidebar">
          {error && <div className="alert alert-error">{error}</div>}

          {!user ? (
            <div className="alert alert-warning">
              Route <code>/api/orders/**</code> được bảo vệ bởi JWT Filter trên API Gateway.{' '}
              <button
                onClick={onOpenAuth}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#60a5fa',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Đăng nhập ngay
              </button>{' '}
              để xem và quản lý đơn hàng.
            </div>
          ) : orders.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              Chưa có đơn hàng nào. Hãy thêm linh kiện vào giỏ và đặt hàng thử!
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="card" style={{ padding: 14 }}>
                <div className="card-top">
                  <strong>Mã đơn: {order.orderCode}</strong>
                  <span className="cat-badge">{order.status}</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                  Giao tới: {order.shippingAddress}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {order.items?.map((item) => (
                    <div key={item.id} style={{ fontSize: '0.82rem' }}>
                      • {item.productName} x{item.quantity} —{' '}
                      <strong>{formatVnd(item.subtotal?.amount ?? 0)}</strong>
                    </div>
                  ))}
                </div>
                <div className="card-bottom">
                  <div className="price">{formatVnd(order.totalAmount?.amount ?? 0)}</div>
                  {order.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-success" onClick={() => void handlePay(order.id)}>
                        <CreditCard size={14} /> Thanh toán
                      </button>
                      <button className="btn btn-danger" onClick={() => void handleCancel(order.id)}>
                        <XCircle size={14} /> Hủy
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Bell size={17} color="#d97706" />
            Thông báo RabbitMQ (Quarkus Service)
          </div>
        </div>

        <div className="build-sidebar">
          {notifications.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>
              Chưa ghi nhận sự kiện <code>order.created</code> nào từ RabbitMQ (hoặc Notification
              Service chưa bật).
            </div>
          ) : (
            notifications.map((n, idx) => (
              <div key={`${n.orderCode}-${idx}`} className="citation-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong style={{ color: '#b45309' }}>{n.orderCode}</strong>
                  <strong className="retail-price">{formatVnd(n.totalAmount)}</strong>
                </div>
                <div>
                  Khách: {n.customerName} ({n.customerEmail})
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
