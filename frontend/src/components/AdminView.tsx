import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  CreditCard,
  Edit3,
  Package,
  Plus,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react'
import { aiApi, catalogApi, formatVnd, orderApi } from '../services/api'
import { AuthUser, Order, Product } from '../types'

interface AdminViewProps {
  user: AuthUser | null
  products: Product[]
  onRefreshCatalog: () => Promise<void>
  onNotify: (msg: string) => void
}

const CATEGORIES = ['CPU', 'MAINBOARD', 'GPU', 'RAM', 'STORAGE', 'PSU']

export function AdminView({ user, products, onRefreshCatalog, onNotify }: AdminViewProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [reloadingRag, setReloadingRag] = useState(false)
  const [error, setError] = useState('')

  // Form thêm / sửa linh kiện
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [sku, setSku] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('CPU')
  const [brand, setBrand] = useState('')
  const [price, setPrice] = useState('0')
  const [stock, setStock] = useState('10')
  const [imageUrl, setImageUrl] = useState('')
  const [attributesJson, setAttributesJson] = useState('{"socket": "AM5"}')
  const [savingProduct, setSavingProduct] = useState(false)

  const loadOrders = async () => {
    if (!user) return
    setLoadingOrders(true)
    try {
      const list = await orderApi.listByCustomer(user.token)
      setOrders(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được danh sách đơn hàng.')
    } finally {
      setLoadingOrders(false)
    }
  }

  useEffect(() => {
    if (user?.role === 'ROLE_ADMIN') {
      void loadOrders()
    }
  }, [user?.token])

  const stats = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0)
    const paidRevenue = orders
      .filter((o) => o.status === 'PAID')
      .reduce((sum, o) => sum + (o.totalAmount?.amount ?? 0), 0)
    const pendingOrders = orders.filter((o) => o.status === 'PENDING').length
    return { totalStock, paidRevenue, pendingOrders }
  }, [products, orders])

  if (!user || user.role !== 'ROLE_ADMIN') {
    return (
      <div className="alert alert-error">
        Khu vực này chỉ dành cho Quản trị viên (<code>ROLE_ADMIN</code>). Vui lòng đăng nhập bằng
        tài khoản <code>admin</code>.
      </div>
    )
  }

  const openCreateForm = () => {
    setEditingId(null)
    setSku('')
    setName('')
    setCategory('CPU')
    setBrand('')
    setPrice('0')
    setStock('10')
    setImageUrl('')
    setAttributesJson('{"socket": "LGA1700"}')
    setError('')
    setFormOpen(true)
  }

  const openEditForm = (p: Product) => {
    setEditingId(p.id)
    setSku(p.sku)
    setName(p.name)
    setCategory(p.category)
    setBrand(p.brand)
    setPrice(String(p.price))
    setStock(String(p.stock))
    setImageUrl(p.imageUrl || `/images/products/${p.sku}.svg`)
    setAttributesJson(JSON.stringify(p.attributes || {}, null, 2))
    setError('')
    setFormOpen(true)
  }

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    let parsedAttrs: Record<string, string | number | boolean> = {}
    try {
      parsedAttrs = JSON.parse(attributesJson || '{}')
    } catch {
      setError('Thông số kỹ thuật (JSON) không hợp lệ.')
      return
    }

    setSavingProduct(true)
    try {
      const payload = {
        sku: sku.trim(),
        name: name.trim(),
        category,
        brand: brand.trim(),
        price: Number(price),
        stock: Number(stock),
        status: Number(stock) > 0 ? 'ACTIVE' : 'OUT_OF_STOCK',
        imageUrl: imageUrl.trim() || `/images/products/${sku.trim()}.svg`,
        attributes: parsedAttrs,
      }

      if (editingId) {
        await catalogApi.update(user.token, editingId, payload)
        onNotify(`Đã cập nhật linh kiện "${payload.name}"`)
      } else {
        await catalogApi.create(user.token, payload)
        onNotify(`Đã thêm linh kiện mới "${payload.name}"`)
      }
      setFormOpen(false)
      await onRefreshCatalog()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lưu sản phẩm thất bại.')
    } finally {
      setSavingProduct(false)
    }
  }

  const handleDeleteProduct = async (p: Product) => {
    if (!window.confirm(`Bạn có chắc muốn xóa "${p.name}" khỏi MongoDB?`)) return
    setError('')
    try {
      await catalogApi.remove(user.token, p.id)
      onNotify(`Đã xóa "${p.name}"`)
      await onRefreshCatalog()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xóa sản phẩm thất bại.')
    }
  }

  const handleReloadRag = async () => {
    setReloadingRag(true)
    setError('')
    try {
      const res = await aiApi.reloadKnowledge(user.token)
      onNotify(`Đã nạp lại tri thức AI RAG (${res.knowledge_chunks} đoạn kiến thức)`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không nạp lại được tri thức RAG.')
    } finally {
      setReloadingRag(false)
    }
  }

  const handleOrderAction = async (orderId: number, action: 'pay' | 'cancel') => {
    setError('')
    try {
      if (action === 'pay') {
        await orderApi.pay(user.token, orderId)
        onNotify('Đã xác nhận thanh toán đơn hàng')
      } else {
        await orderApi.cancel(user.token, orderId, 'Quản trị viên hủy đơn')
        onNotify('Đã hủy đơn hàng')
      }
      await loadOrders()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Thao tác đơn hàng thất bại.')
    }
  }

  return (
    <section className="admin-wrap">
      <div className="admin-header-bar">
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={22} color="#2563eb" />
            Bảng điều khiển Quản trị viên (ROLE_ADMIN)
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
            Quản lý kho linh kiện MongoDB, đơn hàng toàn hệ thống và nạp lại tri thức AI RAG (được bảo vệ bởi Gateway RBAC).
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ai-outline" onClick={() => void handleReloadRag()} disabled={reloadingRag}>
            <Sparkles size={15} />
            {reloadingRag ? 'Đang nạp RAG...' : 'Nạp lại tri thức AI'}
          </button>
          <button className="btn btn-primary" onClick={openCreateForm}>
            <Plus size={16} />
            Thêm linh kiện mới
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="admin-kpi-grid">
        <div className="kpi-card">
          <span>Tổng mặt hàng</span>
          <strong>{products.length} SKU</strong>
        </div>
        <div className="kpi-card">
          <span>Tổng tồn kho</span>
          <strong>{stats.totalStock} chiếc</strong>
        </div>
        <div className="kpi-card">
          <span>Đơn hàng chờ xử lý</span>
          <strong>{stats.pendingOrders} đơn</strong>
        </div>
        <div className="kpi-card">
          <span>Doanh thu đã thanh toán</span>
          <strong className="retail-price">{formatVnd(stats.paidRevenue)}</strong>
        </div>
      </div>

      {formOpen && (
        <div className="panel" style={{ marginBottom: 18 }}>
          <div className="panel-header">
            <div className="panel-title">
              {editingId ? `Chỉnh sửa linh kiện (${sku})` : 'Thêm linh kiện mới vào Catalog'}
            </div>
            <button className="icon-btn" onClick={() => setFormOpen(false)}>
              <X size={16} />
            </button>
          </div>
          <form onSubmit={handleSaveProduct} className="admin-form-grid">
            <div className="field">
              <label>Mã SKU</label>
              <input value={sku} onChange={(e) => setSku(e.target.value)} required placeholder="CPU-AMD-R7-7800X3D" />
            </div>
            <div className="field">
              <label>Tên linh kiện</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="CPU AMD Ryzen 7 7800X3D" />
            </div>
            <div className="field">
              <label>Danh mục</label>
              <select className="sort-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Thương hiệu</label>
              <input value={brand} onChange={(e) => setBrand(e.target.value)} required placeholder="AMD / ASUS / MSI..." />
            </div>
            <div className="field">
              <label>Giá bán (VNĐ)</label>
              <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} required />
            </div>
            <div className="field">
              <label>Tồn kho</label>
              <input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} required />
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>Đường dẫn ảnh (imageUrl)</label>
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/images/products/..." />
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>Thông số kỹ thuật động (JSON attributes)</label>
              <textarea
                rows={3}
                value={attributesJson}
                onChange={(e) => setAttributesJson(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
              />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" type="submit" disabled={savingProduct}>
                <CheckCircle2 size={16} />
                {savingProduct ? 'Đang lưu...' : editingId ? 'Lưu cập nhật' : 'Tạo linh kiện'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => setFormOpen(false)}>
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-header">
          <div className="panel-title">
            <Package size={17} color="#2563eb" />
            Danh sách Linh kiện trong MongoDB ({products.length})
          </div>
          <button className="btn btn-secondary" onClick={() => void onRefreshCatalog()}>
            <RefreshCw size={14} /> Đồng bộ
          </button>
        </div>

        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Sản phẩm</th>
                <th>Loại</th>
                <th>Giá bán</th>
                <th>Tồn kho</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id || p.sku}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{p.sku}</td>
                  <td>
                    <strong>{p.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{p.brand}</div>
                  </td>
                  <td>
                    <span className="cat-badge">{p.category}</span>
                  </td>
                  <td className="retail-price">{formatVnd(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-light-outline" onClick={() => openEditForm(p)}>
                        <Edit3 size={14} /> Sửa
                      </button>
                      <button className="btn btn-danger" onClick={() => void handleDeleteProduct(p)}>
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Quản lý Đơn hàng toàn hệ thống ({orders.length})</div>
          <button className="btn btn-secondary" onClick={() => void loadOrders()} disabled={loadingOrders}>
            <RefreshCw size={14} /> Làm mới
          </button>
        </div>

        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Số món</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Xử lý</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>{o.orderCode}</td>
                  <td>
                    <strong>{o.customerName}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{o.customerEmail}</div>
                  </td>
                  <td>{o.items?.length || 0}</td>
                  <td className="retail-price">{formatVnd(o.totalAmount?.amount ?? 0)}</td>
                  <td>
                    <span className="cat-badge">{o.status}</span>
                  </td>
                  <td>
                    {o.status === 'PENDING' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success" onClick={() => void handleOrderAction(o.id, 'pay')}>
                          <CreditCard size={13} /> Thanh toán
                        </button>
                        <button className="btn btn-danger" onClick={() => void handleOrderAction(o.id, 'cancel')}>
                          <XCircle size={13} /> Hủy
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Đã chốt</span>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: 20 }}>
                    Chưa có đơn hàng nào trong hệ thống.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
