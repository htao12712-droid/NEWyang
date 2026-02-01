export interface FundData {
  code: string
  name: string
  netValue: string
  changePercent: string
  updateTime: string
  gztime?: string
  isToday?: boolean
}

export interface FundInfo {
  code: string
  name: string
  timestamp: number
}

const API_TIMEOUT = 10000

export async function fetchFundData(code: string): Promise<FundData> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT)

  try {
    const response = await fetch(`/api/js/${code}.js`, {
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const text = await response.text()
    console.log('API response:', text.substring(0, 200))

    const match = text.match(/jsonpgz\((.+)\);/)
    if (!match) {
      console.error('Failed to match jsonpgz pattern')
      throw new Error('无法解析数据')
    }

    const data = JSON.parse(match[1])
    console.log('Parsed data:', data)

    if (!data.fundcode) {
      throw new Error('无效的基金代码或基金不存在')
    }

    const now = new Date()
    const updateTime = data.gztime ? data.gztime.split(' ')[1] || data.gztime : `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    
    const gszValue = parseFloat(data.gsz)
    const gszzlValue = parseFloat(data.gszzl)

    const today = now.toISOString().split('T')[0]
    const dataDate = data.gztime ? data.gztime.split(' ')[0] : today
    const isToday = dataDate === today

    return {
      code: data.fundcode,
      name: data.name,
      netValue: gszValue.toFixed(4),
      changePercent: gszzlValue.toFixed(2),
      updateTime,
      gztime: data.gztime,
      isToday
    }
  } catch (error) {
    clearTimeout(timeoutId)
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('请求超时,请稍后重试')
    }
    throw error
  }
}
