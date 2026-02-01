# Requirements Document

## Introduction

本系统是一个Web端基金实时估值查询应用,名为"猪猪养鸡"。用户可以通过输入基金代码,查询并实时显示基金的估值信息。

## Glossary

- **基金代码**: 由中国证监会分配的6位数字标识符,用于唯一标识一只基金产品
- **估值信息**: 基金在交易日的实时估算净值,包括估算净值、估算涨跌幅等指标
- **实时显示**: 数据能够快速响应并展示,保证数据的时效性

## Requirements

### Requirement 1: 基金代码输入

**User Story:** 作为投资者,我希望能够输入基金代码,以便查询特定基金的估值信息。

#### Acceptance Criteria

1. WHEN 用户访问应用,系统 SHALL 显示基金代码输入框
2. WHEN 用户输入6位数字基金代码,系统 SHALL 验证输入格式
3. IF 用户输入的基金代码格式不正确,系统 SHALL 显示错误提示信息
4. WHEN 用户点击查询按钮,系统 SHALL 发起查询请求

### Requirement 2: 估值信息展示

**User Story:** 作为投资者,我希望能够实时查看基金的估值信息,以便了解基金的最新表现。

#### Acceptance Criteria

1. WHEN 系统成功获取基金估值数据,系统 SHALL 显示基金的估算净值
2. WHEN 系统成功获取基金估值数据,系统 SHALL 显示基金的估算涨跌幅
3. WHEN 估值为正,系统 SHALL 用绿色标识涨幅
4. WHEN 估值为负,系统 SHALL 用红色标识跌幅
5. WHEN 数据获取失败,系统 SHALL 显示友好的错误提示

### Requirement 3: 实时数据更新

**User Story:** 作为投资者,我希望能够获取最新的估值数据,以便做出及时的决策。

#### Acceptance Criteria

1. WHEN 页面加载后,系统 SHALL 每30秒自动刷新一次估值数据
2. WHEN 用户手动刷新,系统 SHALL 立即获取最新估值数据
3. IF 数据获取超时(超过10秒),系统 SHALL 显示加载状态提示
4. WHEN 数据更新成功,系统 SHALL 显示最后更新时间

### Requirement 4: 用户界面

**User Story:** 作为投资者,我希望界面简洁美观,方便快速查看基金信息。

#### Acceptance Criteria

1. WHEN 用户访问应用,系统 SHALL 响应式布局,支持PC和移动端
2. WHEN 估值数据加载中,系统 SHALL 显示加载动画或进度指示器
3. WHEN 数据展示,系统 SHALL 清晰显示基金代码、基金名称、估算净值和涨跌幅
4. WHEN 涨跌幅显示,系统 SHALL 提供视觉化提示(颜色区分、箭头图标等)

### Requirement 5: 基金信息缓存

**User Story:** 作为投资者,我希望系统能够缓存最近查询的基金信息,方便快速访问。

#### Acceptance Criteria

1. WHEN 用户成功查询基金,系统 SHALL 将基金信息保存到本地缓存
2. WHEN 用户返回应用,系统 SHALL 显示最近查询的5只基金
3. WHEN 用户点击缓存的基金,系统 SHALL 自动加载该基金的估值数据

### Requirement 6: 持仓管理

**User Story:** 作为投资者,我希望能够添加自己的持仓记录,方便查看收益情况。

#### Acceptance Criteria

1. WHEN 用户点击"添加持仓"按钮,系统 SHALL 显示添加持仓表单
2. WHEN 用户输入基金代码,系统 SHALL 验证基金代码格式
3. WHEN 用户输入买入金额,系统 SHALL 验证金额必须大于0
4. WHEN 用户确认添加,系统 SHALL 保存持仓记录到本地存储
5. WHEN 用户添加持仓,系统 SHALL 获取基金的当前估值信息
6. IF 基金代码无效,系统 SHALL 提示用户并阻止添加

### Requirement 7: 收益计算与展示

**User Story:** 作为投资者,我希望能够查看每个持仓的最新收益,了解投资情况。

#### Acceptance Criteria

1. WHEN 用户添加持仓成功,系统 SHALL 显示持仓列表
2. WHEN 系统刷新基金估值,系统 SHALL 自动更新所有持仓的收益
3. 盈亏金额 SHALL 计算公式为: 买入金额 × 当前涨跌幅
4. WHEN 收益为正,系统 SHALL 用绿色标识盈利金额
5. WHEN 收益为负,系统 SHALL 用红色标识亏损金额
6. WHEN 收益为0,系统 SHALL 用灰色标识
7. WHEN 显示持仓列表,系统 SHALL 包含:基金代码、基金名称、买入金额、当前净值、盈亏金额
