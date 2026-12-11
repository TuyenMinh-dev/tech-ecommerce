import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircuitBoard,
  Cpu,
  Eye,
  Flame,
  HardDrive,
  MemoryStick,
  Monitor,
  Plus,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react'
import { formatVnd } from '../services/api'
import { Product } from '../types'
import { ProductVisual } from './ProductVisual'

interface CatalogViewProps {
  products: Product[]
  usingFallback: boolean
  searchQuery: string
  selectedCategory: string
  onSelectCategory: (cat: string) => void
  onAddToCart: (product: Product) => void
  onInspectProduct: (product: Product) => void
  onRunAiPreset: (prompt: string) => void
  onOpenAiTab: () => void
}

const CATEGORY_MENU = [
  { id: 'ALL', label: 'Tất cả linh kiện', icon: Sparkles },
  { id: 'CPU', label: 'CPU - Bộ vi xử lý', icon: Cpu },
  { id: 'MAINBOARD', label: 'Mainboard - Bo mạch chủ', icon: CircuitBoard },
  { id: 'GPU', label: 'VGA - Card màn hình', icon: Monitor },
  { id: 'RAM', label: 'RAM - Bộ nhớ trong', icon: MemoryStick },
  { id: 'STORAGE', label: 'SSD - Ổ cứng NVMe', icon: HardDrive },
  { id: 'PSU', label: 'PSU - Nguồn máy tính', icon: Zap },
]

const HERO_SLIDES = [
  {
    badge: 'RAG HYBRID BUILDER 2026',
    title: 'Build PC Chiến Black Myth: Wukong 25 Triệu',
    desc: 'Chỉ cần gõ ngân sách bằng tiếng Việt, AI tự động lọc kho MongoDB, kiểm tra chuẩn Socket AM5/LGA1700, RAM DDR5 và công suất nguồn an toàn.',
    cta: 'Nhờ AI lên cấu hình ngay',
    prompt: 'Tư vấn bộ PC 25 triệu chơi Black Myth Wukong',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #0284c7 100%)',
  },
  {
    badge: 'WORKSTATION & DEEP LEARNING',
    title: 'Dàn Đồ Họa 4K & AI với RTX 4070 SUPER 12GB',
    desc: '7168 nhân CUDA kết hợp Ryzen 5 7600X, 32GB DDR5 6000MHz & SSD Samsung 990 Pro. Sẵn sàng cân mọi tác vụ Render, Premiere và Train Model.',
    cta: 'Xem gợi ý cấu hình 36 triệu',
    prompt: 'Tư vấn cấu hình 36 triệu làm đồ họa 4K và train AI',
    gradient: 'linear-gradient(135deg, #1e1b4b 0%, #5b21b6 55%, #db2777 100%)',
  },
  {
    badge: 'CHÍNH HÃNG 100% • BẢO HÀNH 36 THÁNG',
    title: 'Cấu Hình Học Tập & Lập Trình Từ 13 Triệu',
    desc: 'Tối ưu chi phí với Intel Core i3/i5 thế hệ mới và Radeon RX 6600 8GB. Chạy mượt IDE, Docker và chiến tốt eSports trên 200 FPS.',
    cta: 'Khám phá cấu hình 13 triệu',
    prompt: 'Build PC 13 triệu học tập lập trình và chơi game nhẹ',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #0f766e 55%, #2563eb 100%)',
  },
]

const PRESET_BUILDS = [
  {
    tag: 'Tiết kiệm',
    title: 'PC Sinh viên / eSports',
    budget: '~13 Triệu',
    specs: 'i3-12100F • RX 6600 8GB • 16GB RAM',
    prompt: 'Build PC 13 triệu học tập lập trình và chơi Valorant',
  },
  {
    tag: 'Bán chạy nhất',
    title: 'PC Gaming Wukong FHD',
    budget: '~25 Triệu',
    specs: 'Ryzen 5 7600X • RTX 4060 • 32GB DDR5',
    prompt: 'Tư vấn bộ PC 25 triệu chơi Black Myth Wukong',
  },
  {
    tag: 'Hiệu năng cao',
    title: 'PC Creator & AI 2K/4K',
    budget: '~36 Triệu',
    specs: 'RTX 4070 SUPER 12GB • 990 Pro • 750W Gold',
    prompt: 'Cấu hình 36 triệu làm đồ họa và train AI',
  },
]

export function CatalogView({
  products,
  usingFallback,
  searchQuery,
  selectedCategory,
  onSelectCategory,
  onAddToCart,
  onInspectProduct,
  onRunAiPreset,
  onOpenAiTab,
}: CatalogViewProps) {
  const [slideIdx, setSlideIdx] = useState(0)
  const [selectedBrand, setSelectedBrand] = useState('ALL')
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default')

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [])

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean))
    return ['ALL', ...Array.from(set)]
  }, [products])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = products.filter((p) => {
      if (selectedCategory !== 'ALL' && p.category.toUpperCase() !== selectedCategory) return false
      if (selectedBrand !== 'ALL' && p.brand !== selectedBrand) return false
      if (!q) return true
      const attrsText = Object.values(p.attributes || {})
        .join(' ')
        .toLowerCase()
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        attrsText.includes(q)
      )
    })

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    return list
  }, [products, selectedCategory, selectedBrand, searchQuery, sortBy])

  const activeSlide = HERO_SLIDES[slideIdx]

  return (
    <section>
      {/* Bento Hero Layout giống trang TMĐT lớn */}
      <div className="bento-hero">
        <aside className="category-sidebar">
          <div className="sidebar-title">Danh mục sản phẩm</div>
          {CATEGORY_MENU.map((item) => {
            const Icon = item.icon
            const count =
              item.id === 'ALL'
                ? products.length
                : products.filter((p) => p.category.toUpperCase() === item.id).length
            return (
              <button
                key={item.id}
                className={`sidebar-item ${selectedCategory === item.id ? 'active' : ''}`}
                onClick={() => onSelectCategory(item.id)}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <Icon size={16} />
                  {item.label}
                </span>
                <span className="count-pill">{count}</span>
              </button>
            )
          })}
          <button className="sidebar-item ai-cta-row" onClick={onOpenAiTab}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Bot size={16} />
              AI Build PC Tự động
            </span>
            <ArrowRight size={14} />
          </button>
        </aside>

        <div className="hero-banner" style={{ background: activeSlide.gradient }}>
          <div className="hero-banner-content">
            <span className="hero-badge">{activeSlide.badge}</span>
            <h1>{activeSlide.title}</h1>
            <p>{activeSlide.desc}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
              <button className="btn hero-btn-primary" onClick={() => onRunAiPreset(activeSlide.prompt)}>
                <Bot size={17} />
                {activeSlide.cta}
              </button>
              <button className="btn hero-btn-ghost" onClick={() => onSelectCategory('GPU')}>
                Xem VGA nổi bật
              </button>
            </div>
          </div>

          <div className="slider-controls">
            <button
              type="button"
              className="slider-arrow"
              onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Slide trước"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="slider-dots">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  className={`slider-dot ${idx === slideIdx ? 'active' : ''}`}
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              className="slider-arrow"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Slide tiếp"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="hero-right-cards">
          <div className="promo-mini-card blue" onClick={onOpenAiTab}>
            <div className="promo-kicker">TRỢ LÝ HYBRID RAG</div>
            <h3>Tự bóc tách ngân sách từ 1 câu chat</h3>
            <p>Kiểm tra chuẩn Socket, RAM DDR4/DDR5 & công suất Nguồn tức thì.</p>
            <span className="promo-link">
              Thử ngay <ArrowRight size={14} />
            </span>
          </div>
          <div className="promo-mini-card emerald">
            <div className="promo-kicker">CAM KẾT CHẤT LƯỢNG</div>
            <h3>100% Linh kiện chính hãng</h3>
            <ul className="promo-list">
              <li>
                <CheckCircle2 size={14} /> Đổi mới 30 ngày đầu
              </li>
              <li>
                <CheckCircle2 size={14} /> Bảo hành chính hãng 36 tháng
              </li>
              <li>
                <CheckCircle2 size={14} /> Đồng bộ kho MongoDB Reactive
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Dải cấu hình PC gợi ý nhanh */}
      <div className="preset-strip">
        <div className="preset-header">
          <Flame size={19} color="#ef4444" />
          <h2>Cấu hình PC Đề xuất nhanh theo Ngân sách (Chạy qua AI RAG)</h2>
        </div>
        <div className="preset-grid">
          {PRESET_BUILDS.map((b) => (
            <button key={b.title} className="preset-card" onClick={() => onRunAiPreset(b.prompt)}>
              <div className="preset-top">
                <span className="preset-tag">{b.tag}</span>
                <span className="preset-budget">{b.budget}</span>
              </div>
              <div className="preset-title">{b.title}</div>
              <div className="preset-specs">{b.specs}</div>
              <div className="preset-action">
                Phân tích & Lắp ráp bằng AI <ArrowRight size={14} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {usingFallback && (
        <div className="alert alert-warning">
          Đang hiển thị danh mục dự phòng cục bộ (16 sản phẩm chuẩn) vì API Gateway / Catalog
          Service (<code>localhost:8080</code>) chưa bật.
        </div>
      )}

      {/* Thanh lọc thương hiệu & sắp xếp */}
      <div className="catalog-toolbar">
        <div className="brand-filter-group">
          <span className="toolbar-label">Thương hiệu:</span>
          <div className="brand-chips">
            {brands.map((brand) => (
              <button
                key={brand}
                className={`brand-chip ${selectedBrand === brand ? 'active' : ''}`}
                onClick={() => setSelectedBrand(brand)}
              >
                {brand === 'ALL' ? 'Tất cả' : brand}
              </button>
            ))}
          </div>
        </div>

        <div className="sort-group">
          <span className="toolbar-label">Hiển thị {filtered.length} sản phẩm</span>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')}
          >
            <option value="default">Sắp xếp: Nổi bật</option>
            <option value="price-asc">Giá: Thấp đến Cao</option>
            <option value="price-desc">Giá: Cao đến Thấp</option>
          </select>
        </div>
      </div>

      {/* Lưới sản phẩm TMĐT */}
      <div className="product-grid">
        {filtered.map((product) => {
          const specEntries = Object.entries(product.attributes || {}).slice(0, 3)
          const monthly = Math.round(product.price / 12)
          return (
            <article key={product.id || product.sku} className="product-card">
              <div className="card-badges-row">
                <span className="cat-badge">{product.category}</span>
                <span className="installment-badge">Trả góp 0%</span>
              </div>

              <div className="card-visual-wrap" onClick={() => onInspectProduct(product)}>
                <ProductVisual
                  category={product.category}
                  brand={product.brand}
                  imageUrl={product.imageUrl || `/images/products/${product.sku}.svg`}
                  alt={product.name}
                />
              </div>

              <div className="card-body">
                <div className="card-meta">
                  <span className="brand-name">{product.brand}</span>
                  <span className="rating-text">
                    <Star size={12} fill="#f59e0b" color="#f59e0b" /> 5.0
                  </span>
                </div>

                <h3 className="product-title" onClick={() => onInspectProduct(product)}>
                  {product.name}
                </h3>

                <div className="spec-list">
                  {specEntries.map(([key, val]) => (
                    <span key={key} className="spec-chip">
                      {key}: <strong>{String(val)}</strong>
                    </span>
                  ))}
                </div>
              </div>

              <div className="card-footer">
                <div className="price-row">
                  <div>
                    <div className="retail-price">{formatVnd(product.price)}</div>
                    <div className="monthly-hint">Trả góp từ {formatVnd(monthly)}/tháng</div>
                  </div>
                  <span className="stock-badge">Sẵn {product.stock}</span>
                </div>

                <div className="card-cta-row">
                  <button
                    className="btn btn-light-outline"
                    onClick={() => onInspectProduct(product)}
                    title="Xem thông số chi tiết"
                  >
                    <Eye size={15} />
                    Chi tiết
                  </button>
                  <button className="btn btn-primary" onClick={() => onAddToCart(product)}>
                    <Plus size={15} />
                    Thêm giỏ
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          Không tìm thấy linh kiện phù hợp. Hãy thử xóa bộ lọc hoặc đổi từ khóa tìm kiếm!
        </div>
      )}
    </section>
  )
}
