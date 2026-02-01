import { useState, useEffect, useCallback, useRef } from 'react'
import FundInput from './components/FundInput'
import FundDisplay from './components/FundDisplay'
import HistoryList from './components/HistoryList'
import PortfolioList from './components/PortfolioList'
import AddPortfolioDialog from './components/AddPortfolioDialog'
import PortfolioDetail from './components/PortfolioDetail'
import PortfolioManager from './components/PortfolioManager'
import AuthModal from './components/AuthModal'
import { fetchFundData } from './api/fundApi'
import { auth } from './api/auth'
import './App.css'

interface FundData {
  code: string
  name: string
  netValue: string
  changePercent: string
  updateTime: string
  gztime?: string
  isToday?: boolean
}

interface FundInfo {
  code: string
  name: string
  timestamp: number
}

interface PortfolioItem {
  code: string
  name: string
  buyAmount: number
  currentNetValue?: string
  profit?: number
  changePercent?: string
}

function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [isLoginMode, setIsLoginMode] = useState(true)
  const [currentFund, setCurrentFund] = useState<FundData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<FundInfo[]>([])
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [selectedPortfolio, setSelectedPortfolio] = useState<PortfolioItem | null>(null)
  const [selectedPortfolioGroup, setSelectedPortfolioGroup] = useState<{ id: string } | null>(null)
  const [fundDataMap, setFundDataMap] = useState<Record<string, FundData>>({})
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const portfolioIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (auth.isLoggedIn()) {
      const username = auth.getCurrentUser()
      setCurrentUser(username)
      loadUserData(username)
      loadHistory()
    } else {
      setShowAuthModal(true)
    }
  }, [])

  const loadUserData = (username: string) => {
    const userData = auth.getUserData(username)
    if (userData) {
      const allItems = userData.portfolios.flatMap(p => p.items)
      setPortfolio(allItems)
    }
  }

  const loadHistory = () => {
    const saved = localStorage.getItem('fundHistory')
    if (saved) {
      try {
        setHistory(JSON.parse(saved))
      } catch (error) {
        console.error('Failed to load history:', error)
      }
    }
  }

  const addToHistory = (fund: FundData) => {
    const newHistory = [
      {
        code: fund.code,
        name: fund.name,
        timestamp: Date.now()
      },
      ...history.filter(h => h.code !== fund.code)
    ].slice(0, 5)

    setHistory(newHistory)

    try {
      localStorage.setItem('fundHistory', JSON.stringify(newHistory))
    } catch (error) {
      console.error('Failed to save history:', error)
    }
  }

  const updatePortfolioProfit = (portfolioData: PortfolioItem[], dataMap: Record<string, FundData>) => {
    return portfolioData.map(item => {
      const fundData = dataMap[item.code]
      if (fundData) {
        const changePercent = parseFloat(fundData.changePercent)
        const profit = fundData.isToday ? item.buyAmount * (changePercent / 100) : 0
        return {
          ...item,
          name: fundData.name,
          currentNetValue: fundData.netValue,
          profit,
          changePercent: fundData.changePercent
        }
      }
      return item
    })
  }

  const fetchFundDataForPortfolio = async (codes: string[]) => {
    const newDataMap = { ...fundDataMap }
    
    for (const code of codes) {
      try {
        const data = await fetchFundData(code)
        newDataMap[code] = data
      } catch (error) {
        console.error(`Failed to fetch data for ${code}:`, error)
      }
    }

    setFundDataMap(newDataMap)
    
    const updatedPortfolio = updatePortfolioProfit(portfolio, newDataMap)
    setPortfolio(updatedPortfolio)

    const userData = auth.getCurrentUserData()
    if (userData) {
      userData.portfolios = userData.portfolios.map(p => ({
        ...p,
        items: p.items.map(item => {
          const updated = updatedPortfolio.find(u => u.code === item.code)
          return updated || item
        })
      }))
      auth.saveCurrentUserData(userData)
    }
  }

  const fetchFund = useCallback(async (code: string) => {
    setLoading(true)
    setError(null)

    try {
      const data = await fetchFundData(code)
      setCurrentFund(data)
      setError(null)

      setFundDataMap(prev => ({
        ...prev,
        [code]: data
      }))

      addToHistory(data)

      const updatedPortfolio = updatePortfolioProfit(portfolio, { ...fundDataMap, [code]: data })
      setPortfolio(updatedPortfolio)

      clearInterval(intervalRef.current || undefined)
      intervalRef.current = setInterval(() => {
        fetchFundData(code).then(updatedData => {
          setCurrentFund(updatedData)
          setFundDataMap(prev => ({
            ...prev,
            [code]: updatedData
          }))
          const updated = updatePortfolioProfit(portfolio, { ...fundDataMap, [code]: updatedData })
          setPortfolio(updated)
        }).catch(err => {
          console.error('Auto refresh failed:', err)
        })
      }, 30000)

    } catch (err) {
      setError(err instanceof Error ? err.message : '获取基金信息失败')
      setCurrentFund(null)
    } finally {
      setLoading(false)
    }
  }, [history, portfolio, fundDataMap])

  const handleSearch = (code: string) => {
    fetchFund(code)
  }

  const handleSelectHistory = (code: string) => {
    fetchFund(code)
  }

  const handleAddPortfolio = async (code: string, amount: number, portfolioId?: string) => {
    try {
      const data = await fetchFundData(code)
      const changePercent = parseFloat(data.changePercent)
      const profit = data.isToday ? amount * (changePercent / 100) : 0

      const newItem: PortfolioItem = {
        code,
        name: data.name,
        buyAmount: amount,
        currentNetValue: data.netValue,
        profit,
        changePercent: data.changePercent
      }

      const userData = auth.getCurrentUserData()
      if (userData) {
        if (portfolioId) {
          const portfolioGroup = userData.portfolios.find(p => p.id === portfolioId)
          if (portfolioGroup) {
            portfolioGroup.items = [
              newItem,
              ...portfolioGroup.items.filter(item => item.code !== code)
            ]
          }
        } else {
          if (userData.portfolios.length === 0) {
            userData.portfolios.push({
              id: 'default',
              name: '默认组合',
              items: [newItem]
            })
          } else {
            userData.portfolios[0].items = [
              newItem,
              ...userData.portfolios[0].items.filter(item => item.code !== code)
            ]
          }
        }
        auth.saveCurrentUserData(userData)
        loadUserData(currentUser!)
      }

      alert('持仓添加成功!')
    } catch (error) {
      alert('添加失败: ' + (error instanceof Error ? error.message : '未知错误'))
    }
  }

  const handleRemovePortfolio = (code: string) => {
    const userData = auth.getCurrentUserData()
    if (userData) {
      userData.portfolios = userData.portfolios.map(p => ({
        ...p,
        items: p.items.filter(item => item.code !== code)
      }))
      userData.portfolios = userData.portfolios.filter(p => p.items.length > 0)
      auth.saveCurrentUserData(userData)
      loadUserData(currentUser!)
    }
  }

  const handleAddPortfolioGroup = (name: string) => {
    const userData = auth.getCurrentUserData()
    if (userData) {
      userData.portfolios.push({
        id: Date.now().toString(),
        name,
        items: []
      })
      auth.saveCurrentUserData(userData)
      loadUserData(currentUser!)
    }
  }

  const handleDeletePortfolioGroup = (id: string) => {
    const userData = auth.getCurrentUserData()
    if (userData) {
      userData.portfolios = userData.portfolios.filter(p => p.id !== id)
      auth.saveCurrentUserData(userData)
      loadUserData(currentUser!)
      if (selectedPortfolioGroup?.id === id) {
        setSelectedPortfolioGroup(null)
      }
    }
  }

  const handleSelectPortfolioGroup = (portfolio: { id: string } | null) => {
    setSelectedPortfolioGroup(portfolio)
    const userData = auth.getCurrentUserData()
    if (userData && portfolio) {
      const group = userData.portfolios.find(p => p.id === portfolio.id)
      if (group) {
        setPortfolio(group.items)
      }
    } else {
      loadUserData(currentUser!)
    }
  }

  const validateCode = (code: string): boolean => {
    return /^\d{6}$/.test(code)
  }

  const handleRegister = (username: string, password: string) => {
    if (auth.register(username, password)) {
      setCurrentUser(username)
      setShowAuthModal(false)
      loadUserData(username)
    } else {
      alert('用户名已存在')
    }
  }

  const handleLogin = (username: string, password: string) => {
    if (auth.login(username, password)) {
      setCurrentUser(username)
      setShowAuthModal(false)
      loadUserData(username)
    } else {
      alert('用户名或密码错误')
    }
  }

  const handleLogout = () => {
    auth.logout()
    setCurrentUser(null)
    setPortfolio([])
    setSelectedPortfolioGroup(null)
    setShowAuthModal(true)
  }

  useEffect(() => {
    if (portfolio.length > 0) {
      fetchFundDataForPortfolio(portfolio.map(p => p.code))
      
      clearInterval(portfolioIntervalRef.current || undefined)
      portfolioIntervalRef.current = setInterval(() => {
        fetchFundDataForPortfolio(portfolio.map(p => p.code))
      }, 30000)
    }

    return () => {
      if (portfolioIntervalRef.current) {
        clearInterval(portfolioIntervalRef.current)
      }
    }
  }, [portfolio.length])

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  if (!currentUser) {
    return (
      <div className="app">
        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onRegister={handleRegister}
            onLogin={handleLogin}
            isLoginMode={isLoginMode}
            onToggleMode={() => setIsLoginMode(!isLoginMode)}
          />
        )}
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div>
            <h1>猪猪养鸡</h1>
            <p className="subtitle">基金实时估值查询</p>
          </div>
          <div className="user-info">
            <span className="username">{currentUser}</span>
            <button className="logout-button" onClick={handleLogout}>退出</button>
          </div>
        </header>

        <main className="main">
          <FundInput onSearch={handleSearch} loading={loading} />
          <FundDisplay data={currentFund} loading={loading} error={error} />
          
          <div className="action-buttons">
            <button className="add-portfolio-button" onClick={() => setShowAddDialog(true)}>
              + 添加持仓
            </button>
          </div>

          <PortfolioManager
            portfolios={auth.getCurrentUserData()?.portfolios.map(p => ({
              ...p,
              totalAssets: p.items.reduce((sum, item) => sum + item.buyAmount, 0),
              totalProfit: p.items.reduce((sum, item) => sum + (item.profit || 0), 0)
            })) || []}
            currentPortfolio={selectedPortfolioGroup}
            onAddPortfolio={handleAddPortfolioGroup}
            onSelectPortfolio={handleSelectPortfolioGroup}
            onDeletePortfolio={handleDeletePortfolioGroup}
            onAddHolding={() => {}}
          />
          
          <PortfolioList 
            portfolio={portfolio} 
            onRemove={handleRemovePortfolio}
            onItemClick={setSelectedPortfolio}
          />
          <HistoryList onSelect={handleSelectHistory} history={history} />
        </main>

        <footer className="footer">
          <p>数据来源于天天基金网,仅供参考,不构成投资建议</p>
        </footer>
      </div>

      {showAddDialog && (
        <AddPortfolioDialog
          onAdd={handleAddPortfolio}
          onClose={() => setShowAddDialog(false)}
          validateCode={validateCode}
          portfolioId={selectedPortfolioGroup?.id}
        />
      )}

      {selectedPortfolio && (
        <PortfolioDetail
          fundCode={selectedPortfolio.code}
          fundName={selectedPortfolio.name}
          holdingAmount={selectedPortfolio.buyAmount}
          profit={selectedPortfolio.profit || 0}
          changePercent={selectedPortfolio.changePercent || '0.00'}
          onClose={() => setSelectedPortfolio(null)}
        />
      )}
    </div>
  )
}

export default App
