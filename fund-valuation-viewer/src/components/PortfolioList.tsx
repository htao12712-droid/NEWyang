import './PortfolioList.css'

interface PortfolioItem {
  code: string
  name: string
  buyAmount: number
  currentNetValue?: string
  profit?: number
  changePercent?: string
}

interface PortfolioListProps {
  portfolio: PortfolioItem[]
  onRemove: (code: string) => void
  onItemClick?: (item: PortfolioItem) => void
}

export default function PortfolioList({ portfolio, onRemove, onItemClick }: PortfolioListProps) {
  if (portfolio.length === 0) {
    return null
  }

  const totalProfit = portfolio.reduce((sum, item) => sum + (item.profit || 0), 0)
  const totalAssets = portfolio.reduce((sum, item) => sum + item.buyAmount, 0)

  return (
    <div className="portfolio-list">
      <h3>我的持仓</h3>

      <div className="portfolio-summary">
        <div className="summary-row">
          <span className="summary-label">总资产:</span>
          <span className={`summary-value assets`}>
            {totalAssets.toFixed(2)} 元
          </span>
        </div>
        <div className="summary-row">
          <span className="summary-label">总收益:</span>
          <span className={`summary-value ${totalProfit > 0 ? 'positive' : 'negative'}`}>
            {totalProfit >= 0 ? '+' : ''}{totalProfit.toFixed(2)} 元
          </span>
        </div>
      </div>

      <div className="portfolio-items">
        {portfolio.map((item) => (
          <div 
            key={item.code} 
            className="portfolio-item clickable"
            onClick={() => onItemClick?.(item)}
          >
            <div className="item-header">
              <span className="item-code">{item.code}</span>
              <button
                className="remove-button"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove(item.code)
                }}
                title="删除持仓"
              >
                ×
              </button>
            </div>

            <div className="item-name">{item.name}</div>

            <div className="item-details">
              <div className="detail-row">
                <span className="detail-label">持有金额:</span>
                <span className="detail-value">{item.buyAmount.toFixed(2)} 元</span>
              </div>

              {item.currentNetValue && (
                <>
                  <div className="detail-row">
                    <span className="detail-label">当前净值:</span>
                    <span className="detail-value">{item.currentNetValue}</span>
                  </div>

                  <div className="detail-row profit-row">
                    <span className="detail-label">盈亏金额:</span>
                    <span className={`detail-value profit-value ${item.profit && item.profit > 0 ? 'positive' : (item.profit && item.profit < 0 ? 'negative' : '')}`}>
                      {item.profit && item.profit > 0 ? '+' : ''}{item.profit?.toFixed(2) || '0.00'} 元
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
