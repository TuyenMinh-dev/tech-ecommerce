import { Bot, Cpu, Headphones, Package, Search, Shield, ShieldCheck, ShoppingCart, Truck, User, X } from 'lucide-react'
import { formatVnd } from '../services/api'
import { AuthUser } from '../types'

export type ActiveTab = 'catalog' | 'ai' | 'orders' | 'admin'

interface HeaderProps {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
  searchQuery: string
  onSearchChange: (q: string) => void
  cartCount: number
  cartTotal: number
  onOpenCart: () => void
  user: AuthUser | null
  onOpenAuth: () => void
  onLogout: () => void
  backendOnline: boolean
}

export function Header({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  cartCount,
  cartTotal,
  onOpenCart,
  user,
  onOpenAuth,
  onLogout,
  backendOnline,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="top-strip">
        <div className="container top-strip-inner">
          <div className="top-strip-items">
            <span>
              <ShieldCheck size={13} /> Hàng chính hãng 100%
            </span>
            <span>
              <Truck size={13} /> Giao nhanh 2h • Đóng gói chống sốc
            </span>
            <span>
              <Headphones size={13} /> Hotline: 033.760.3134 (Lê Minh Tuyên)
            </span>
          </div>
          <span className={`status-pill ${backendOnline ? '' : 'offline'}`}>
            <span className="dot" />
          
          </span>
        </div>
      </div>

      <div className="header-main">
        <div className="container header-main-inner">
          <div className="brand" onClick={() => onTabChange('catalog')}>
            <div className="brand-icon">
              <Cpu size={24} />
            </div>
            <div>
              <div className="brand-title">TechStore HaUI</div>
              <div className="brand-sub">Linh kiện PC • AI Build Advisor</div>
            </div>
          </div>

          <form
            className="header-search"
            onSubmit={(e) => {
              e.preventDefault()
              onTabChange('catalog')
            }}
          >
            <Search size={17} color="#64748b" />
            <input
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value)
                if (activeTab !== 'catalog') onTabChange('catalog')
              }}
              placeholder="Bạn cần tìm linh kiện gì? (VD: RTX 4070, Ryzen 5, B650, DDR5...)"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => onSearchChange('')}
                aria-label="Xóa tìm kiếm"
              >
                <X size={15} />
              </button>
            )}
            <button type="submit" className="search-submit-btn">
              Tìm kiếm
            </button>
          </form>

          <div className="header-actions">
            <button className="header-action-btn cart-btn" onClick={onOpenCart}>
              <div className="cart-icon-wrap">
                <ShoppingCart size={20} />
                {cartCount > 0 && <span className="cart-count-dot">{cartCount}</span>}
              </div>
              <div className="action-text">
                <span className="action-label">Giỏ hàng</span>
                <span className="action-value">{cartCount > 0 ? formatVnd(cartTotal) : 'Trống'}</span>
              </div>
            </button>

            {user ? (
              <button className="header-action-btn" onClick={onOpenAuth} title="Quản lý tài khoản & Đổi mật khẩu">
                <User size={19} />
                <div className="action-text">
                  <span className="action-label">{user.username}</span>
                  <span className="action-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Đổi MK / Thoát
                  </span>
                </div>
              </button>
            ) : (
              <button className="header-action-btn primary-auth" onClick={onOpenAuth}>
                <User size={19} />
                <div className="action-text">
                  <span className="action-label">Tài khoản</span>
                  <span className="action-value">Đăng nhập</span>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="subnav-bar">
        <div className="container subnav-inner">
          <nav className="nav-tabs" aria-label="Menu chính">
            <button
              className={`nav-tab ${activeTab === 'catalog' ? 'active' : ''}`}
              onClick={() => onTabChange('catalog')}
            >
              <Cpu size={16} />
              Siêu thị Linh kiện
            </button>
            <button
              className={`nav-tab ai-tab ${activeTab === 'ai' ? 'active' : ''}`}
              onClick={() => onTabChange('ai')}
            >
              <Bot size={16} />
              Trợ lý AI Build PC (RAG)
              <span className="hot-tag">HOT</span>
            </button>
            <button
              className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => onTabChange('orders')}
            >
              <Package size={16} />
              Đơn hàng & Thông báo
            </button>
            {user?.role === 'ROLE_ADMIN' && (
              <button
                className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
                onClick={() => onTabChange('admin')}
              >
                <Shield size={16} />
                Quản trị (Admin)
              </button>
            )}
          </nav>

          <div className="hot-keywords">
            <span>Tìm nhiều:</span>
            {['RTX 4060', 'Ryzen 5', 'DDR5', 'AM5'].map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => {
                  onSearchChange(kw)
                  onTabChange('catalog')
                }}
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
