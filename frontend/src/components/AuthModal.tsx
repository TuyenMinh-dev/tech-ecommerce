import { FormEvent, useState } from 'react'
import { X } from 'lucide-react'
import { authApi } from '../services/api'
import { AuthUser } from '../types'

interface AuthModalProps {
  onClose: () => void
  onAuthenticated: (user: AuthUser) => void
}

export function AuthModal({ onClose, onAuthenticated }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res =
        mode === 'login'
          ? await authApi.login(username.trim(), password)
          : await authApi.register({
              username: username.trim(),
              password,
              email: email.trim(),
              fullName: fullName.trim(),
            })
      onAuthenticated(res)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}. Hãy chắc chắn auth-service & api-gateway đang chạy.`
          : 'Không thể xác thực với Auth Service.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="backdrop center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h3>{mode === 'login' ? 'Đăng nhập (Auth JWT)' : 'Đăng ký tài khoản mới'}</h3>
          <button className="btn btn-secondary" onClick={onClose} style={{ padding: 6 }}>
            <X size={16} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Tên đăng nhập</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="admin"
            />
          </div>

          {mode === 'register' && (
            <>
              <div className="field">
                <label>Họ và tên</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Lê Minh Tuyên"
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="tuyenlm@haui.edu.vn"
                />
              </div>
            </>
          )}

          <div className="field">
            <label>Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
          </button>
        </form>

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.84rem', color: 'var(--muted)' }}>
          {mode === 'login' ? (
            <>
              Chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register')
                  setUsername('')
                  setPassword('')
                  setError('')
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#60a5fa',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Đăng ký ngay
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setUsername('admin')
                  setPassword('admin123')
                  setError('')
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#60a5fa',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Quay lại đăng nhập
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
