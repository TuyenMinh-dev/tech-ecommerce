import { Bot, Check, ShieldCheck, ShoppingCart, Truck, X } from 'lucide-react'
import { formatVnd } from '../services/api'
import { Product } from '../types'
import { ProductVisual } from './ProductVisual'

interface ProductDetailModalProps {
  product: Product
  onClose: () => void
  onAddToCart: (product: Product) => void
  onAskAi: (product: Product) => void
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onAskAi,
}: ProductDetailModalProps) {
  const entries = Object.entries(product.attributes || {})

  return (
    <div className="backdrop center" onClick={onClose}>
      <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="cat-badge">{product.category}</span>
            <span className="sku-tag">SKU: {product.sku}</span>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="detail-body">
          <div className="detail-visual-box">
            <ProductVisual
              category={product.category}
              brand={product.brand}
              imageUrl={product.imageUrl || `/images/products/${product.sku}.svg`}
              alt={product.name}
              size="lg"
            />
            <div className="detail-brand-pill">{product.brand} Chính hãng</div>
          </div>

          <div className="detail-info">
            <h2>{product.name}</h2>

            <div className="detail-price-box">
              <div className="price-main">{formatVnd(product.price)}</div>
              <div className="price-sub">
                Đã bao gồm VAT • Còn <strong>{product.stock}</strong> sản phẩm tại kho
              </div>
            </div>

            <div className="policy-grid">
              <div className="policy-item">
                <ShieldCheck size={16} color="#059669" />
                <span>Bảo hành chính hãng 36 tháng</span>
              </div>
              <div className="policy-item">
                <Truck size={16} color="#2563eb" />
                <span>Giao nhanh nội thành & chống sốc</span>
              </div>
              <div className="policy-item">
                <Check size={16} color="#059669" />
                <span>Hỗ trợ kiểm tra tương thích miễn phí</span>
              </div>
            </div>

            <div className="specs-table-wrap">
              <div className="specs-table-title">Thông số kỹ thuật chi tiết</div>
              <table className="specs-table">
                <tbody>
                  <tr>
                    <td>Thương hiệu</td>
                    <td>{product.brand}</td>
                  </tr>
                  <tr>
                    <td>Danh mục</td>
                    <td>{product.category}</td>
                  </tr>
                  {entries.map(([key, val]) => (
                    <tr key={key}>
                      <td>{key}</td>
                      <td>{String(val)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="detail-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  onAddToCart(product)
                  onClose()
                }}
              >
                <ShoppingCart size={18} />
                Thêm vào giỏ hàng
              </button>
              <button
                className="btn btn-ai-outline btn-lg"
                onClick={() => {
                  onAskAi(product)
                  onClose()
                }}
              >
                <Bot size={18} />
                Hỏi AI cách phối bộ với món này
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
