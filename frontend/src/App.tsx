import { useCallback, useEffect, useState } from 'react'
import { AdminView } from './components/AdminView'
import { AiAdvisorView } from './components/AiAdvisorView'
import { AuthModal } from './components/AuthModal'
import { CartDrawer } from './components/CartDrawer'
import { CatalogView } from './components/CatalogView'
import { Footer } from './components/Footer'
import { ActiveTab, Header } from './components/Header'
import { OrdersView } from './components/OrdersView'
import { ProductDetailModal } from './components/ProductDetailModal'
import { FALLBACK_PRODUCTS } from './data/fallbackCatalog'
import { aiApi, catalogApi } from './services/api'
import { AuthUser, CartItem, Product } from './types'

const AUTH_STORAGE_KEY = 'techstore_auth_user'

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog')
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS)
  const [usingFallback, setUsingFallback] = useState(false)
  const [backendOnline, setBackendOnline] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null)
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null)

  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [toast, setToast] = useState('')

  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY)
      return saved ? (JSON.parse(saved) as AuthUser) : null
    } catch {
      return null
    }
  })

  const refreshCatalog = useCallback(async () => {
    try {
      const list = await catalogApi.getAll()
      if (Array.isArray(list) && list.length > 0) {
        setProducts(list)
        setUsingFallback(false)
        setBackendOnline(true)
      }
    } catch {
      setProducts(FALLBACK_PRODUCTS)
      setUsingFallback(true)
      try {
        await aiApi.health()
        setBackendOnline(true)
      } catch {
        setBackendOnline(false)
      }
    }
  }, [])

  useEffect(() => {
    void refreshCatalog()
  }, [refreshCatalog])

  // Lắng nghe luồng Server-Sent Events (SSE) từ Catalog WebFlux để cập nhật sản phẩm real-time
  useEffect(() => {
    if (!backendOnline || usingFallback || typeof EventSource === 'undefined') return
    const es = new EventSource('/api/products/stream')
    es.onmessage = (event) => {
      try {
        const updated = JSON.parse(event.data) as Product
        if (!updated?.sku) return
        setProducts((prev) => {
          const exists = prev.some((p) => p.id === updated.id || p.sku === updated.sku)
          if (exists) {
            return prev.map((p) => (p.id === updated.id || p.sku === updated.sku ? updated : p))
          }
          return [updated, ...prev]
        })
      } catch {
        // ignore malformed sse frame
      }
    }
    return () => es.close()
  }, [backendOnline, usingFallback])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.sku === product.sku)
      if (existing) {
        return prev.map((i) =>
          i.product.sku === product.sku ? { ...i, quantity: i.quantity + 1 } : i,
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
    showToast(`Đã thêm "${product.name}" vào giỏ hàng`)
  }

  const handleAddBuildToCart = (buildItems: Product[]) => {
    setCart((prev) => {
      const next = [...prev]
      for (const product of buildItems) {
        const idx = next.findIndex((i) => i.product.sku === product.sku)
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 }
        } else {
          next.push({ product, quantity: 1 })
        }
      }
      return next
    })
    setCartOpen(true)
    showToast(`Đã thêm trọn bộ ${buildItems.length} linh kiện vào giỏ hàng`)
  }

  const handleUpdateQty = (sku: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.sku === sku ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    )
  }

  const handleAuthenticated = (authUser: AuthUser) => {
    setUser(authUser)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser))
    showToast(`Đăng nhập thành công (${authUser.username})`)
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    if (activeTab === 'admin') setActiveTab('catalog')
    showToast('Đã đăng xuất')
  }

  const handleRunAiPrompt = (prompt: string) => {
    setPendingAiPrompt(prompt)
    setActiveTab('ai')
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        backendOnline={backendOnline}
      />

      <main className="container main-content">
        {toast && <div className="toast-banner">{toast}</div>}

        {activeTab === 'catalog' && (
          <CatalogView
            products={products}
            usingFallback={usingFallback}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onAddToCart={handleAddToCart}
            onInspectProduct={setInspectedProduct}
            onRunAiPreset={handleRunAiPrompt}
            onOpenAiTab={() => setActiveTab('ai')}
          />
        )}

        {activeTab === 'ai' && (
          <AiAdvisorView
            catalogProducts={products}
            pendingPrompt={pendingAiPrompt}
            onConsumePendingPrompt={() => setPendingAiPrompt(null)}
            onAddBuildToCart={handleAddBuildToCart}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersView user={user} onOpenAuth={() => setAuthOpen(true)} />
        )}

        {activeTab === 'admin' && (
          <AdminView
            user={user}
            products={products}
            onRefreshCatalog={refreshCatalog}
            onNotify={showToast}
          />
        )}
      </main>

      <Footer
        onSelectCategory={(cat) => {
          setSelectedCategory(cat)
          setActiveTab('catalog')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        onOpenAi={() => {
          setActiveTab('ai')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />

      {inspectedProduct && (
        <ProductDetailModal
          product={inspectedProduct}
          onClose={() => setInspectedProduct(null)}
          onAddToCart={handleAddToCart}
          onAskAi={(p) =>
            handleRunAiPrompt(
              `Tư vấn cấu hình PC 25 triệu phối hợp với ${p.name} có tương thích không?`,
            )
          }
        />
      )}

      {cartOpen && (
        <CartDrawer
          items={cart}
          user={user}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onClearCart={() => setCart([])}
          onOpenAuth={() => {
            setCartOpen(false)
            setAuthOpen(true)
          }}
          onOrderCreated={() => setActiveTab('orders')}
        />
      )}

      {authOpen && (
        <AuthModal
          currentUser={user}
          onClose={() => setAuthOpen(false)}
          onAuthenticated={handleAuthenticated}
          onLogout={handleLogout}
        />
      )}
    </div>
  )
}
