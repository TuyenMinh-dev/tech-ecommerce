import { FormEvent, Fragment, useEffect, useRef, useState } from 'react'
import { BookOpen, Bot, CheckCircle2, Cpu, Send, ShoppingCart, Sparkles } from 'lucide-react'
import { aiApi, formatVnd } from '../services/api'
import { AiChatResponse, AiProductRecommendation, Product } from '../types'

interface AiAdvisorViewProps {
  catalogProducts: Product[]
  pendingPrompt?: string | null
  onConsumePendingPrompt?: () => void
  onAddBuildToCart: (items: Product[]) => void
}

interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  text: string
  data?: AiChatResponse
}

const SAMPLE_PROMPTS = [
  'Tư vấn bộ PC 25 triệu chơi Black Myth Wukong',
  'Cấu hình 36 triệu làm đồ họa và train AI',
  'Build PC 13 triệu học tập lập trình văn phòng',
  'Chính sách bảo hành tại shop như thế nào?',
]

function renderInlineBold(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>
    }
    return <Fragment key={idx}>{part}</Fragment>
  })
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split('\n')
  return (
    <div className="formatted-reply">
      {lines.map((line, i) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={i} style={{ height: 6 }} />
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="reply-bullet">
              <span className="bullet-dot">•</span>
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          )
        }
        return <p key={i}>{renderInlineBold(trimmed)}</p>
      })}
    </div>
  )
}

export function AiAdvisorView({
  catalogProducts,
  pendingPrompt,
  onConsumePendingPrompt,
  onAddBuildToCart,
}: AiAdvisorViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Xin chào! Mình là **Trợ lý Kỹ sư AI Build PC (Hybrid RAG)**. Bạn chỉ cần nhập 1 câu tự nhiên (ví dụ: **"25 triệu chơi Black Myth Wukong"**), mình sẽ tự bóc tách ngân sách, kiểm tra tương thích Socket/RAM/PSU và đề xuất bộ linh kiện tối ưu từ kho!',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [latestBuild, setLatestBuild] = useState<AiChatResponse | null>(null)
  const lastConsumedRef = useRef<string | null>(null)

  const sendQuestion = async (question: string) => {
    const trimmed = question.trim()
    if (!trimmed || loading) return

    setError('')
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', text: trimmed }])
    setInput('')
    setLoading(true)

    try {
      const res = await aiApi.chat(trimmed)
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: res.reply, data: res },
      ])
      setLatestBuild(res)
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}. Hãy kiểm tra ai-assistant-service (:8085) và api-gateway (:8080).`
          : 'Không gọi được AI Assistant Service.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (pendingPrompt && pendingPrompt !== lastConsumedRef.current) {
      lastConsumedRef.current = pendingPrompt
      void sendQuestion(pendingPrompt)
      onConsumePendingPrompt?.()
    }
  }, [pendingPrompt])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendQuestion(input)
  }

  const mapRecommendationToProduct = (rec: AiProductRecommendation): Product => {
    const found = catalogProducts.find(
      (p) => (rec.sku && p.sku === rec.sku) || p.name === rec.name,
    )
    if (found) return found
    return {
      id: rec.sku || rec.name,
      sku: rec.sku || rec.name,
      name: rec.name,
      category: rec.category,
      brand: rec.brand || 'TechStore',
      price: rec.price,
      stock: 10,
      status: 'ACTIVE',
      attributes: rec.specs,
    }
  }

  const usagePercent =
    latestBuild?.parsed_budget && latestBuild.total_price > 0
      ? Math.min(100, Math.round((latestBuild.total_price / latestBuild.parsed_budget) * 100))
      : 0

  return (
    <section className="ai-layout">
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Bot size={19} color="#2563eb" />
            Trò chuyện với Trợ lý AI Build PC (RAG)
          </div>
          {latestBuild && (
            <span className="spec-chip">
              {latestBuild.llm_provider} •{' '}
              {latestBuild.is_fallback ? 'Dữ liệu dự phòng' : 'MongoDB Live'}
            </span>
          )}
        </div>

        <div className="chat-messages">
          {messages.map((m) => (
            <div key={m.id} className={`msg ${m.role}`}>
              {m.role === 'assistant' ? <FormattedReply text={m.text} /> : m.text}
            </div>
          ))}
          {loading && (
            <div className="msg assistant" style={{ color: 'var(--muted)' }}>
              Đang lọc linh kiện tương thích và truy xuất kiến thức RAG...
            </div>
          )}
        </div>

        {error && (
          <div style={{ padding: '0 18px' }}>
            <div className="alert alert-error">{error}</div>
          </div>
        )}

        <div className="quick-prompts">
          {SAMPLE_PROMPTS.map((q) => (
            <button key={q} className="quick-chip" onClick={() => void sendQuestion(q)}>
              {q}
            </button>
          ))}
        </div>

        <form className="chat-input-bar" onSubmit={handleSubmit}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập 1 câu duy nhất, VD: Build PC 25 triệu chơi Wukong..."
            disabled={loading}
          />
          <button className="btn btn-primary" type="submit" disabled={loading || !input.trim()}>
            <Send size={16} />
            Gửi
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            <Sparkles size={18} color="#2563eb" />
            Bảng Cấu hình & Kiểm tra Tương thích
          </div>
        </div>

        <div className="build-sidebar">
          {!latestBuild ? (
            <div className="ai-empty-guide">
              <Cpu size={34} color="#2563eb" />
              <h4>Chưa có cấu hình nào được tạo</h4>
              <p>
                Hãy gửi câu hỏi hoặc chọn 1 gợi ý nhanh bên trái. Hệ thống sẽ hiển thị bảng cấu
                hình 6 món chi tiết, kiểm tra tương thích phần cứng và nút thêm cả bộ vào giỏ hàng.
              </p>
            </div>
          ) : (
            <>
              <div className="budget-summary-card">
                <div className="budget-row">
                  <span>Ngân sách mục tiêu</span>
                  <strong>
                    {latestBuild.parsed_budget
                      ? formatVnd(latestBuild.parsed_budget)
                      : 'Tự do theo nhu cầu'}
                  </strong>
                </div>
                {latestBuild.total_price > 0 && (
                  <div className="budget-row">
                    <span>Tổng chi phí cấu hình</span>
                    <strong className="retail-price" style={{ fontSize: '1.12rem' }}>
                      {formatVnd(latestBuild.total_price)}
                    </strong>
                  </div>
                )}
                {latestBuild.parsed_budget && latestBuild.total_price > 0 && (
                  <div className="budget-progress-wrap">
                    <div className="budget-progress-bar">
                      <div className="budget-progress-fill" style={{ width: `${usagePercent}%` }} />
                    </div>
                    <div className="budget-progress-meta">
                      <span>Tối ưu {usagePercent}% ngân sách</span>
                      {latestBuild.remaining_budget !== null && latestBuild.remaining_budget >= 0 && (
                        <span>Còn dư {formatVnd(latestBuild.remaining_budget)}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {latestBuild.compatibility_checks.length > 0 && (
                <div className="compat-box">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CheckCircle2 size={16} /> Kiểm tra Tương thích Phần cứng (Đạt 100%)
                  </strong>
                  {latestBuild.compatibility_checks.map((chk) => (
                    <span key={chk}>• {chk}</span>
                  ))}
                </div>
              )}

              {latestBuild.recommended_products.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                    Danh sách linh kiện đề xuất ({latestBuild.recommended_products.length} món):
                  </div>
                  {latestBuild.recommended_products.map((item) => (
                    <div key={`${item.category}-${item.name}`} className="build-part-row">
                      <div>
                        <span className="cat-badge" style={{ marginRight: 6 }}>
                          {item.category}
                        </span>
                        <strong>{item.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 3 }}>
                          {item.reason}
                        </div>
                      </div>
                      <div className="part-price">{formatVnd(item.price)}</div>
                    </div>
                  ))}

                  <button
                    className="btn btn-primary btn-lg"
                    style={{ marginTop: 4 }}
                    onClick={() =>
                      onAddBuildToCart(
                        latestBuild.recommended_products.map(mapRecommendationToProduct),
                      )
                    }
                  >
                    <ShoppingCart size={17} />
                    Thêm cả bộ {latestBuild.recommended_products.length} món vào giỏ hàng
                  </button>
                </div>
              )}

              {latestBuild.rag_citations.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <BookOpen size={15} color="#2563eb" /> Nguồn tri thức RAG trích dẫn:
                  </div>
                  {latestBuild.rag_citations.map((cit, idx) => (
                    <div key={`${cit.section}-${idx}`} className="citation-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <strong style={{ color: '#1d4ed8' }}>{cit.section}</strong>
                        <span style={{ color: 'var(--muted)' }}>
                          Khớp {(cit.score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div style={{ color: 'var(--text-secondary)' }}>{cit.excerpt}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
