import { useState } from 'react'
import './AuthModal.css'

interface AuthModalProps {
  onClose: () => void
  onRegister: (username: string, password: string) => void
  onLogin: (username: string, password: string) => void
  isLoginMode: boolean
  onToggleMode: () => void
}

export default function AuthModal({ 
  onClose, 
  onRegister, 
  onLogin, 
  isLoginMode, 
  onToggleMode 
}: AuthModalProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username.trim()) {
      setError('请输入用户名')
      return
    }

    if (!password) {
      setError('请输入密码')
      return
    }

    if (isLoginMode) {
      onLogin(username.trim(), password)
    } else {
      onRegister(username.trim(), password)
    }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <div className="auth-header">
          <h2>{isLoginMode ? '登录' : '注册'}</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">用户名</label>
            <input
              id="username"
              type="text"
              placeholder="输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">密码</label>
            <input
              id="password"
              type="password"
              placeholder="输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="auth-actions">
            <button type="submit" className="submit-button">
              {isLoginMode ? '登录' : '注册'}
            </button>
          </div>

          <div className="auth-toggle">
            {isLoginMode ? (
              <p>
                没有账号？ <button type="button" onClick={onToggleMode}>立即注册</button>
              </p>
            ) : (
              <p>
                已有账号？ <button type="button" onClick={onToggleMode}>立即登录</button>
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
