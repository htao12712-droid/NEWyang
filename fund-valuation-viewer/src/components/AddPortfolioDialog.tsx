import { useState } from 'react'
import './AddPortfolioDialog.css'

interface AddPortfolioDialogProps {
  onAdd: (code: string, amount: number, portfolioId?: string) => void
  onClose: () => void
  validateCode: (code: string) => boolean
  portfolioId?: string
}

export default function AddPortfolioDialog({ onAdd, onClose, validateCode, portfolioId }: AddPortfolioDialogProps) {
  const [code, setCode] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateCode(code)) {
      setError('请输入6位基金代码')
      return
    }

    const amountNum = parseFloat(amount)
    if (!amountNum || amountNum <= 0) {
      setError('请输入有效的持有金额')
      return
    }

    onAdd(code, amountNum, portfolioId)
    onClose()
  }

  return (
    <div className="add-portfolio-overlay">
      <div className="add-portfolio-dialog">
        <div className="dialog-header">
          <h2>{portfolioId ? '添加持仓到组合' : '添加持仓'}</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fund-code">基金代码</label>
            <input
              id="fund-code"
              type="text"
              placeholder="输入6位基金代码"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
            />
          </div>

          <div className="form-group">
            <label htmlFor="buy-amount">持有金额 (元)</label>
            <input
              id="buy-amount"
              type="number"
              placeholder="输入持有金额"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="0.01"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="dialog-actions">
            <button type="button" className="cancel-button" onClick={onClose}>取消</button>
            <button type="submit" className="confirm-button">添加</button>
          </div>
        </form>
      </div>
    </div>
  )
}
