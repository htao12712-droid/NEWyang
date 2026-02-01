import './HistoryList.css'

interface FundInfo {
  code: string
  name: string
  timestamp: number
}

interface HistoryListProps {
  onSelect: (code: string) => void
  history: FundInfo[]
}

export default function HistoryList({ onSelect, history }: HistoryListProps) {
  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)

    if (minutes < 1) return '刚刚'
    if (minutes < 60) return `${minutes}分钟前`
    if (minutes < 1440) return `${Math.floor(minutes / 60)}小时前`
    return date.toLocaleDateString()
  }

  if (history.length === 0) {
    return null
  }

  return (
    <div className="history-list">
      <h3>最近查询</h3>
      <div className="history-items">
        {history.map((fund) => (
          <div
            key={fund.code}
            className="history-item"
            onClick={() => onSelect(fund.code)}
          >
            <span className="history-code">{fund.code}</span>
            <span className="history-name">{fund.name}</span>
            <span className="history-time">{formatTime(fund.timestamp)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
