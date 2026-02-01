import './FundDisplay.css'

interface FundData {
  code: string
  name: string
  netValue: string
  changePercent: string
  updateTime: string
  gztime?: string
}

interface FundDisplayProps {
  data: FundData | null
  loading: boolean
  error: string | null
}

export default function FundDisplay({ data, loading, error }: FundDisplayProps) {
  if (loading) {
    return (
      <div className="fund-display loading">
        <div className="spinner"></div>
        <p>正在获取基金估值...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="fund-display error">
        <p>{error}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="fund-display empty">
        <p>请输入基金代码查询估值信息</p>
      </div>
    )
  }

  const isPositive = parseFloat(data.changePercent) >= 0

  return (
    <div className="fund-display">
      <div className="fund-header">
        <h2 className="fund-name">{data.name}</h2>
        <span className="fund-code">{data.code}</span>
      </div>

      <div className="fund-value">
        <div className="value-label">估算净值</div>
        <div className="value-number">{data.netValue}</div>
      </div>

      <div className={`fund-change ${parseFloat(data.changePercent) > 0 ? 'positive' : 'negative'}`}>
        <div className="change-label">估算涨跌幅</div>
        <div className="change-value">
          {parseFloat(data.changePercent) > 0 ? '▲' : (parseFloat(data.changePercent) < 0 ? '▼' : '')} {Math.abs(parseFloat(data.changePercent)).toFixed(2)}%
        </div>
      </div>

      <div className="fund-footer">
        <span className="update-time">更新时间: {data.updateTime}</span>
      </div>
      
      {data.gztime && (
        <div className="fund-footer">
          <span className="trade-date">交易日: {data.gztime}</span>
        </div>
      )}
    </div>
  )
}
