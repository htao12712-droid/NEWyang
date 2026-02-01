import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import './PortfolioDetail.css'

interface FundHistoryData {
  date: string
  value: number
}

interface PortfolioDetailProps {
  fundCode: string
  fundName: string
  holdingAmount: number
  profit: number
  changePercent: string
  onClose: () => void
}

export default function PortfolioDetail({ 
  fundCode, 
  fundName, 
  holdingAmount, 
  profit, 
  changePercent,
  onClose 
}: PortfolioDetailProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)
  const changeValue = parseFloat(changePercent)

  useEffect(() => {
    if (!chartRef.current) return

    if (chartInstance.current) {
      chartInstance.current.dispose()
    }

    const mockHistoryData: FundHistoryData[] = Array.from({ length: 30 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (29 - i))
      const baseValue = 0
      const randomValue = (Math.random() - 0.5) * 4
      return {
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        value: baseValue + randomValue
      }
    })

    const chart = echarts.init(chartRef.current)
    chartInstance.current = chart

    const lineColor = changeValue >= 0 ? '#ef5350' : '#4CAF50'
    const areaColorStart = changeValue >= 0 ? 'rgba(239, 83, 80, 0.3)' : 'rgba(76, 175, 80, 0.3)'
    const areaColorEnd = changeValue >= 0 ? 'rgba(239, 83, 80, 0.05)' : 'rgba(76, 175, 80, 0.05)'
    const shadowColor = changeValue >= 0 ? 'rgba(239, 83, 80, 0.3)' : 'rgba(76, 175, 80, 0.3)'

    const option = {
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '8%',
        containLabel: true
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const param = params[0]
          const value = param.value
          const sign = value >= 0 ? '+' : ''
          return `${param.axisValue}<br/>涨跌幅: ${sign}${value.toFixed(2)}%`
        },
        backgroundColor: 'rgba(255,255,255, 0.95)',
        borderColor: '#e0e0e0',
        borderWidth: 1,
        textStyle: {
          color: '#333',
          fontSize: 13
        },
        padding: [8, 12],
        extraCssText: 'box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-radius: 6px;'
      },
      xAxis: {
        type: 'category',
        data: mockHistoryData.map(d => d.date),
        boundaryGap: false,
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        axisLabel: {
          color: '#999',
          fontSize: 11,
          margin: 10
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#f0f0f0',
            type: 'dashed'
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        axisLabel: {
          color: '#999',
          fontSize: 11,
          formatter: (value: number) => `${value.toFixed(0)}%`
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0',
            type: 'dashed'
          }
        }
      },
      series: [
        {
          name: '涨跌幅',
          type: 'line',
          data: mockHistoryData.map(d => d.value),
          smooth: true,
          symbol: 'circle',
          symbolSize: 4,
          showSymbol: false,
          lineStyle: {
            color: lineColor,
            width: 2,
            shadowColor: shadowColor,
            shadowBlur: 10
          },
          itemStyle: {
            color: lineColor
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: areaColorStart
              },
              {
                offset: 1,
                color: areaColorEnd
              }
            ])
          },
          emphasis: {
            focus: 'series',
            showSymbol: true,
            symbolSize: 6,
            lineStyle: {
              width:3
            }
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: {
              color: '#e0e0e0',
              type: 'solid',
              width: 1
            },
            data: [
              {
                yAxis: 0
              }
            ]
          }
        }
      ]
    }

    chart.setOption(option)

    const handleResize = () => {
      chart.resize()
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  }, [changePercent])

  return (
    <div className="portfolio-detail-overlay" onClick={onClose}>
      <div className="portfolio-detail-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <div className="header-left">
            <h2 className="fund-name">{fundName}</h2>
            <span className="fund-code">{fundCode}</span>
          </div>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="detail-summary">
          <div className="summary-item">
            <div className="summary-label">最新涨幅</div>
            <div className={`summary-value change ${changeValue >= 0 ? 'up' : 'down'}`}>
              {changeValue >= 0 ? '+' : ''}{changeValue.toFixed(2)}%
            </div>
          </div>

          <div className="summary-item">
            <div className="summary-label">最新收益</div>
            <div className={`summary-value profit ${profit >= 0 ? 'up' : 'down'}`}>
              {profit >= 0 ? '+' : ''}{profit.toFixed(2)}
            </div>
          </div>

          <div className="summary-item">
            <div className="summary-label">持有金额</div>
            <div className="summary-value amount">
              {holdingAmount.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="chart-container">
          <h3 className="chart-title">历史涨跌幅 (30天)</h3>
          <div ref={chartRef} className="chart"></div>
        </div>
      </div>
    </div>
  )
}
