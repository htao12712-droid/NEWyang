import { useState } from 'react'
import './FundInput.css'

interface FundInputProps {
  onSearch: (code: string) => void
  loading: boolean
}

export default function FundInput({ onSearch, loading }: FundInputProps) {
  const [code, setCode] = useState('')

  const validateCode = (input: string): boolean => {
    return /^\d{6}$/.test(input)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateCode(code)) {
      onSearch(code)
    } else {
      alert('请输入6位基金代码')
    }
  }

  return (
    <form className="fund-input" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="输入6位基金代码"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        maxLength={6}
        disabled={loading}
      />
      <button type="submit" disabled={loading || code.length !== 6}>
        {loading ? '查询中...' : '查询'}
      </button>
    </form>
  )
}
