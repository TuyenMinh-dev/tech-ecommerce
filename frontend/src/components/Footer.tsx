import { Cpu, Database, MessageSquareCode, ShieldCheck } from 'lucide-react'

interface FooterProps {
  onSelectCategory: (cat: string) => void
  onOpenAi: () => void
}

export function Footer({ onSelectCategory, onOpenAi }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">
            <Cpu size={20} />
            <span>TechStore HaUI</span>
          </div>
          <p className="footer-desc">
            Sàn thương mại điện tử linh kiện máy tính & trợ lý AI Build PC theo kiến trúc
            Microservices, Hybrid RAG và Domain-Driven Design (DDD).
          </p>
          <div className="footer-author">
            Sinh viên thực hiện: <strong>Lê Minh Tuyên</strong> (MSV: 2024609044) • ĐH Công nghiệp Hà Nội
          </div>
        </div>

        <div>
          <h4>Danh mục linh kiện</h4>
          <ul>
            {['CPU', 'MAINBOARD', 'GPU', 'RAM', 'STORAGE', 'PSU'].map((c) => (
              <li key={c}>
                <button type="button" onClick={() => onSelectCategory(c)}>
                  {c} chính hãng
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Chính sách & Hỗ trợ</h4>
          <ul>
            <li>
              <ShieldCheck size={14} /> Bảo hành chính hãng 36 - 60 tháng
            </li>
            <li>
              <MessageSquareCode size={14} />{' '}
              <button type="button" onClick={onOpenAi}>
                Tư vấn Build PC bằng AI (RAG)
              </button>
            </li>
            <li>
              <Database size={14} /> Kiểm tra tồn kho thời gian thực
            </li>
          </ul>
        </div>

        <div>
          <h4>Kiến trúc Microservices</h4>
          <div className="arch-pills">
            <span>API Gateway :8080</span>
            <span>Catalog WebFlux :8081</span>
            <span>Auth JWT :8082</span>
            <span>Order DDD :8083</span>
            <span>Quarkus AMQP :8084</span>
            <span>FastAPI RAG :8085</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
