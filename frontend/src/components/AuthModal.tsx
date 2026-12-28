import { FormEvent, useState } from 'react'
import { KeyRound, LogOut, MailCheck, X } from 'lucide-react'
import { authApi } from '../services/api'
import { AuthUser } from '../types'

interface AuthModalProps {
  currentUser: AuthUser | null
  onClose: () => void
  onAuthenticated: (user: AuthUser) => void
  onLogout: () => void
}

type AuthMode = 'login' | 'register' | 'forgot'

export function AuthModal({
  currentUser,
  onClose,
  onAuthenticated,
  onLogout,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [otpCode, setOtpCode] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const resetMessages = () => {
    setError('')
    setInfo('')
  }

  const switchMode = (next: AuthMode) => {
    setMode(next)
    resetMessages()
    setOtpCode('')
    if (next === 'login') {
      setUsername('admin')
      setPassword('admin123')
    } else {
      setUsername('')
      setPassword('')
    }
  }

  const handleSendOtp = async (purpose: 'REGISTER' | 'RESET_PASSWORD') => {
    resetMessages()
    if (!email.trim() || !email.includes('@')) {
      setError('Vui lòng nhập địa chỉ email hợp lệ trước khi gửi OTP.')
      return
    }
    setSendingOtp(true)
    try {
      const res =
        purpose === 'REGISTER'
          ? await authApi.sendOtp(email.trim(), 'REGISTER')
          : await authApi.forgotPassword(email.trim())
      setInfo(
        res.demoOtp
          ? `${res.message} Mã OTP Demo của bạn là: ${res.demoOtp} (hiệu lực ${res.expiryMinutes} phút).`
          : res.message,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gửi mã OTP.')
    } finally {
      setSendingOtp(false)
    }
  }

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault()
    resetMessages()
    setLoading(true)
    try {
      if (mode === 'login') {
        const res = await authApi.login(username.trim(), password)
        onAuthenticated(res)
        onClose()
      } else if (mode === 'register') {
        if (!otpCode.trim()) {
          setError('Vui lòng bấm "Gửi mã OTP" và nhập mã xác thực từ email.')
          setLoading(false)
          return
        }
        const res = await authApi.register({
          username: username.trim(),
          password,
          email: email.trim(),
          fullName: fullName.trim(),
          otpCode: otpCode.trim(),
        })
        onAuthenticated(res)
        onClose()
      } else {
        const res = await authApi.resetPassword({
          email: email.trim(),
          otpCode: otpCode.trim(),
          newPassword,
        })
        setMode('login')
        setPassword('')
        setOtpCode('')
        setInfo(res.message)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xử lý yêu cầu xác thực.')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!currentUser) return
    resetMessages()
    setLoading(true)
    try {
      const res = await authApi.changePassword(currentUser.token, {
        currentPassword,
        newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setInfo(res.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đổi mật khẩu thất bại.')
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
            marginBottom: 14,
          }}
        >
          <h3>
            {currentUser
              ? `Tài khoản: ${currentUser.username}`
              : mode === 'login'
                ? 'Đăng nhập (JWT)'
                : mode === 'register'
                  ? 'Đăng ký & Xác thực OTP'
                  : 'Khôi phục mật khẩu (OTP)'}
          </h3>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={16} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {info && <div className="alert alert-success">{info}</div>}

        {currentUser ? (
          <div>
            <div className="budget-summary-card" style={{ marginBottom: 14 }}>
              <div className="budget-row">
                <span>Tên đăng nhập</span>
                <strong>{currentUser.username}</strong>
              </div>
              <div className="budget-row">
                <span>Email</span>
                <strong>{currentUser.email}</strong>
              </div>
              <div className="budget-row">
                <span>Vai trò</span>
                <span className="cat-badge">{currentUser.role}</span>
              </div>
            </div>

            <form onSubmit={handleChangePassword}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <KeyRound size={15} color="#2563eb" /> Đổi mật khẩu tài khoản
              </div>
              <div className="field">
                <label>Mật khẩu hiện tại</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label>Mật khẩu mới (tối thiểu 6 ký tự)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" type="submit" disabled={loading} style={{ flex: 1 }}>
                  {loading ? 'Đang lưu...' : 'Cập nhật mật khẩu'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    onLogout()
                    onClose()
                  }}
                >
                  <LogOut size={15} /> Đăng xuất
                </button>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Đăng ký OTP
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${mode === 'forgot' ? 'active' : ''}`}
                onClick={() => switchMode('forgot')}
              >
                Quên mật khẩu
              </button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              {(mode === 'login' || mode === 'register') && (
                <div className="field">
                  <label>Tên đăng nhập</label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="admin"
                  />
                </div>
              )}

              {mode === 'register' && (
                <div className="field">
                  <label>Họ và tên</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    placeholder="Lê Minh Tuyên"
                  />
                </div>
              )}

              {(mode === 'register' || mode === 'forgot') && (
                <>
                  <div className="field">
                    <label>Email nhận mã OTP</label>
                    <div className="otp-row">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="email@gmail.com"
                      />
                      <button
                        type="button"
                        className="btn btn-ai-outline"
                        disabled={sendingOtp}
                        onClick={() =>
                          void handleSendOtp(mode === 'register' ? 'REGISTER' : 'RESET_PASSWORD')
                        }
                      >
                        <MailCheck size={15} />
                        {sendingOtp ? 'Đang gửi...' : 'Gửi OTP'}
                      </button>
                    </div>
                  </div>

                  <div className="field">
                    <label>Mã xác thực OTP (6 số)</label>
                    <input
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      required
                      maxLength={6}
                      placeholder="Nhập mã 6 số từ email"
                    />
                  </div>
                </>
              )}

              {mode === 'forgot' ? (
                <div className="field">
                  <label>Mật khẩu mới (tối thiểu 6 ký tự)</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
              ) : (
                <div className="field">
                  <label>Mật khẩu</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={mode === 'register' ? 6 : undefined}
                    required
                  />
                </div>
              )}

              <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
                {loading
                  ? 'Đang xử lý...'
                  : mode === 'login'
                    ? 'Đăng nhập ngay'
                    : mode === 'register'
                      ? 'Xác thực OTP & Tạo tài khoản'
                      : 'Xác nhận đặt lại mật khẩu'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
