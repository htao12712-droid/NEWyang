# 基金实时估值查询应用

Feature Name: fund-valuation-viewer
Updated: 2026-02-01

## Description

"猪猪养鸡"是一个Web端基金实时估值查询应用。用户可以输入基金代码,系统通过第三方API获取基金的实时估值信息,并在页面上展示估算净值、涨跌幅等关键指标。系统支持自动刷新、本地缓存、持仓管理等功能,提供良好的用户体验。

## Architecture

### System Architecture

```mermaid
graph TD
    A[用户浏览器] -->|HTTP请求| B[前端应用]
    B -->|基金估值API| C[第三方数据源]
    B -->|本地存储| D[浏览器localStorage]
    B -->|实时更新| E[定时器]
    E -->|自动刷新| B
```

### Component Architecture

```mermaid
graph LR
    A[UI组件层]
    B[FundInput组件]
    C[FundDisplay组件]
    D[HistoryList组件]
    E[状态管理]
    F[API服务层]
    G[Fund估值API]

    A --> E
    A --> F
    E --> A
    F --> G
```

## Components and Interfaces

### Frontend Components

#### FundInput组件
- 职责: 接收用户输入的基金代码
- 接口:
  - `onSearch(code: string)`: 触发搜索事件
  - `validate(code: string): boolean`: 验证基金代码格式
- Props: `placeholder`, `disabled`

#### FundDisplay组件
- 职责: 展示基金估值信息
- 接口:
  - `data: FundData`: 接收基金数据对象
- 状态:
  - `loading: boolean`: 加载状态
  - `error: string | null`: 错误信息
- 视觉要素: 净值、涨跌幅、更新时间、涨跌颜色区分

#### HistoryList组件
- 职责: 展示最近查询的基金历史
- 接口:
  - `history: FundInfo[]`: 历史记录数组
  - `onSelect(code: string)`: 选择历史记录事件

#### Portfolio组件
- 职责: 管理用户的持仓记录
- 接口:
  - `portfolio: PortfolioItem[]`: 持仓数组
  - `fundDataMap: Map<string, FundData>`: 基金数据映射
  - `onAdd: (code: string, amount: number) => void`: 添加持仓
  - `onRemove: (code: string) => void`: 删除持仓
- 视觉要素: 基金代码、基金名称、买入金额、当前净值、盈亏金额

### API Service

#### Fund估值API
- 端点: 第三方基金数据API(如天天基金、蛋卷基金等)
- 请求参数:
  - `code`: 基金代码
- 响应数据:
  ```typescript
  interface FundData {
    code: string
    name: string
    netValue: string
    changePercent: string
    updateTime: string
  }
  ```
- 错误处理: 超时、网络错误、无效基金代码

### Data Models

```typescript
interface FundInfo {
  code: string
  name: string
  timestamp: number
}

interface FundData {
  code: string
  name: string
  netValue: string
  changePercent: string
  updateTime: string
  dayChange?: string
}

interface PortfolioItem {
  code: string
  name: string
  buyAmount: number
  buyNetValue?: number
  currentNetValue?: string
  profit?: number
}

interface AppState {
  currentFund: FundData | null
  history: FundInfo[]
  portfolio: PortfolioItem[]
  fundDataMap: Record<string, FundData>
  loading: boolean
  error: string | null
}
```

## Correctness Properties

### Invariants
1. 基金代码必须是6位数字
2. 涨跌幅范围应在合理区间内(-20%到+20%)
3. 本地缓存最多保存5条记录
4. 自动刷新间隔为30秒

### Constraints
1. API请求超时时间为10秒
2. 每次查询必须有用户主动触发或定时器触发
3. 错误信息必须对用户友好

## Error Handling

### 错误场景和处理策略

1. **无效基金代码**
   - 检测: API返回错误或验证失败
   - 处理: 显示"基金代码无效,请检查后重试"

2. **网络错误**
   - 检测: fetch请求失败或超时
   - 处理: 显示"网络连接失败,请检查网络后重试"

3. **API限流**
   - 检测: API返回429状态码
   - 处理: 显示"请求过于频繁,请稍后再试"

4. **数据解析错误**
   - 检测: 响应数据格式不匹配
   - 处理: 显示"数据解析失败,请联系管理员"

5. **缓存读取失败**
   - 检测: localStorage访问异常
   - 处理: 静默失败,不显示错误信息

## Test Strategy

### 单元测试
1. 基金代码验证逻辑
2. 数据格式转换函数
3. 错误处理函数
4. 缓存读写操作

### 集成测试
1. API请求和数据展示流程
2. 自动刷新机制
3. 历史记录功能

### E2E测试
1. 完整的用户查询流程
2. 错误场景的用户体验
3. 响应式布局在不同设备的表现

### 测试覆盖率目标
- 语句覆盖率: >= 80%
- 分支覆盖率: >= 70%

## References

[^1]: (Website) - 天天基金网 API文档(https://fund.eastmoney.com/)
[^2]: (Website) - 蛋卷基金 API文档(https://danjuanapp.com/)
[^3]: (Website) - Vite官方文档(https://vitejs.dev/)
