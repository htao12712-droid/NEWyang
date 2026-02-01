import { useState } from 'react'
import './AddPortfolioDialog.css'

interface Portfolio {
  id: string
  name: string
  items: PortfolioItem[]
  totalAssets: number
  totalProfit: number
}

interface PortfolioItem {
  code: string
  name: string
  buyAmount: number
  currentNetValue?: string
  profit?: number
  changePercent?: string
}

interface PortfolioManagerProps {
  portfolios: Portfolio[]
  currentPortfolio: Portfolio | null
  onAddPortfolio: (name: string) => void
  onSelectPortfolio: (portfolio: Portfolio | null) => void
  onDeletePortfolio: (id: string) => void
  onAddHolding: (code: string, amount: number) => void
}

export default function PortfolioManager({
  portfolios,
  currentPortfolio,
  onAddPortfolio,
  onSelectPortfolio,
  onDeletePortfolio,
  onAddHolding
}: PortfolioManagerProps) {
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [portfolioName, setPortfolioName] = useState('')

  const handleAddPortfolio = () => {
    if (!portfolioName.trim()) {
      alert('请输入组合名称')
      return
    }
    onAddPortfolio(portfolioName.trim())
    setPortfolioName('')
    setShowAddDialog(false)
  }

  return (
    <div className="portfolio-manager">
      <div className="manager-header">
        <h3>我的组合</h3>
        <button 
          className="add-portfolio-button"
          onClick={() => setShowAddDialog(true)}
        >
          + 新建组合
        </button>
      </div>

      {portfolios.length === 0 ? (
        <div className="empty-state">
          <p>暂无组合，点击上方按钮创建</p>
        </div>
      ) : (
        <div className="portfolio-list">
          <div
            className={`portfolio-item ${currentPortfolio === null ? 'active' : ''}`}
            onClick={() => onSelectPortfolio(null)}
          >
            <div className="portfolio-info">
              <div className="portfolio-name">全部持仓</div>
              <div className="portfolio-stats">
                <span className="stat-label">总资产:</span>
                <span className="stat-value">
                  {portfolios.reduce((sum, p) => sum + p.totalAssets, 0).toFixed(2)}元
                </span>
              </div>
            </div>
          </div>

          {portfolios.map((portfolio) => (
            <div
              key={portfolio.id}
              className={`portfolio-item ${currentPortfolio?.id === portfolio.id ? 'active' : ''}`}
              onClick={() => onSelectPortfolio(portfolio)}
            >
              <div className="portfolio-info">
                <div className="portfolio-name">{portfolio.name}</div>
                <div className="portfolio-stats">
                  <span className="stat-label">总资产:</span>
                  <span className="stat-value">
                    {portfolio.totalAssets.toFixed(2)}元
                  </span>
                  <span className={`profit-badge ${portfolio.totalProfit >= 0 ? 'positive' : 'negative'}`}>
                    {portfolio.totalProfit >= 0 ? '+' : ''}{portfolio.totalProfit.toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                className="delete-portfolio-button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm(`确定要删除组合"${portfolio.name}"吗？`)) {
                    onDeletePortfolio(portfolio.id)
                  }
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {showAddDialog && (
        <div className="dialog-overlay" onClick={() => setShowAddDialog(false)}>
          <div className="add-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2>新建组合</h2>
              <button className="close-button" onClick={() => setShowAddDialog(false)}>×</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleAddPortfolio() }}>
              <div className="form-group">
                <label>组合名称</label>
                <input
                  type="text"
                  placeholder="输入组合名称"
                  value={portfolioName}
                  onChange={(e) => setPortfolioName(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="dialog-actions">
                <button type="button" className="cancel-button" onClick={() => setShowAddDialog(false)}>取消</button>
                <button type="submit" className="confirm-button">创建</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
