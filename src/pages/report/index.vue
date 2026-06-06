<template>
  <view class="report-page">
    <view class="nav-bar">
      <text class="back-btn" @click="goBack">←</text>
      <text class="nav-title">实验报告</text>
      <view class="nav-placeholder"></view>
    </view>

    <view class="content" v-if="report">
      <!-- 基本信息 -->
      <view class="info-section">
        <text class="report-title">🧪 {{ experiment?.name }}</text>
        <text class="report-date">{{ experiment?.startDate }} - {{ experiment?.endDate }}</text>
      </view>

      <!-- 核心结论 -->
      <view class="conclusion-card">
        <text class="card-label">💡 核心结论</text>
        <text class="conclusion-text">{{ report.conclusion }}</text>
        <view class="confidence-badge" :class="report.confidenceLevel">
          可信度: {{ report.confidenceLevel }}
        </view>
      </view>

      <!-- 趋势折线图：指标变化趋势 -->
      <view class="chart-card" v-if="report.trendData && report.trendData.length > 0">
        <text class="card-label">📈 指标趋势</text>
        <view class="chart-list">
          <view class="chart-item" v-for="(item, idx) in report.trendData" :key="idx">
            <text class="chart-title">{{ item.metricName }}</text>
            <ExperimentChart type="line" :data="item.data" :canvasId="`trend-${idx}`" />
          </view>
        </view>
      </view>

      <!-- 对比柱状图：A/B 组均值对比 -->
      <view class="chart-card" v-if="report.comparisonChartData">
        <text class="card-label">📊 A/B 组对比</text>
        <ExperimentChart type="column" :data="report.comparisonChartData" canvasId="comparison-chart" />
      </view>

      <!-- 指标对比详情 -->
      <view class="comparison-card" v-if="report.metricComparisons.length > 0">
        <text class="card-label">⚖️ 指标对比详情</text>
        <view class="comparison-list">
          <view class="comparison-item" v-for="c in report.metricComparisons" :key="c.metricId">
            <text class="metric-name">{{ c.metricName }}</text>
            <view class="comparison-values">
              <view class="value-group a">
                <text class="group-label">A组</text>
                <text class="group-value">{{ c.groupA.mean.toFixed(1) }}</text>
                <text class="group-count">{{ c.groupA.count }}条记录</text>
              </view>
              <view class="value-diff">
                <text :class="{ positive: c.difference > 0, negative: c.difference < 0 }">
                  {{ c.difference > 0 ? '+' : '' }}{{ c.difference.toFixed(1) }}
                </text>
                <text class="percent">{{ c.percentChange > 0 ? '+' : '' }}{{ c.percentChange.toFixed(1) }}%</text>
              </view>
              <view class="value-group b">
                <text class="group-label">B组</text>
                <text class="group-value">{{ c.groupB.mean.toFixed(1) }}</text>
                <text class="group-count">{{ c.groupB.count }}条记录</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 意外发现 -->
      <view class="findings-card" v-if="report.unexpectedFindings.length > 0">
        <text class="card-label">🔍 意外发现</text>
        <view class="finding-list">
          <text class="finding-item" v-for="(f, idx) in report.unexpectedFindings" :key="idx">
            {{ idx + 1 }}. {{ f }}
          </text>
        </view>
      </view>

      <!-- 导出按钮 -->
      <view class="export-section">
        <button class="export-btn" @click="exportData">📤 导出数据</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { experimentStorage, recordStorage } from '@/utils/storage'
import ExperimentChart from '@/components/ExperimentChart.vue'

const experimentId = ref('')
const experiment = ref<any>(null)
const report = ref<any>(null)

onMounted(() => {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1] as any
  const id = current?.options?.experimentId
  if (id) {
    experimentId.value = id
    generateReport()
  }
})

/**
 * 生成实验报告
 * 包括：指标对比、趋势数据、对比图表、意外发现、可信度评级
 */
function generateReport() {
  experiment.value = experimentStorage.getById(experimentId.value)
  const records = recordStorage.getByExperiment(experimentId.value)

  if (!experiment.value || records.length === 0) {
    uni.showToast({ title: '数据不足，无法生成报告', icon: 'none' })
    return
  }

  // 按日期排序记录
  const sortedRecords = [...records].sort((a: any, b: any) => a.date.localeCompare(b.date))

  // 提取所有日期作为趋势图横坐标
  const allDates = [...new Set(sortedRecords.map((r: any) => r.date))]
  const dateLabels = allDates.map((date: string, index: number) => `Day${index + 1}`)

  // 按指标计算对比数据
  const metricComparisons = experiment.value.metrics.map((m: any) => {
    const groupA = sortedRecords.filter((r: any) => r.groupIndex === 0)
    const groupB = sortedRecords.filter((r: any) => r.groupIndex === 1)

    const valuesA = groupA
      .map((r: any) => r.values.find((v: any) => v.metricId === m.id)?.value)
      .filter((v: any) => v !== undefined && typeof v === 'number')

    const valuesB = groupB
      .map((r: any) => r.values.find((v: any) => v.metricId === m.id)?.value)
      .filter((v: any) => v !== undefined && typeof v === 'number')

    const meanA = valuesA.length > 0 ? valuesA.reduce((a: number, b: number) => a + b, 0) / valuesA.length : 0
    const meanB = valuesB.length > 0 ? valuesB.reduce((a: number, b: number) => a + b, 0) / valuesB.length : 0

    return {
      metricId: m.id,
      metricName: m.name,
      unit: m.unit || '',
      groupA: { mean: meanA, count: valuesA.length },
      groupB: { mean: meanB, count: valuesB.length },
      difference: meanB - meanA,
      percentChange: meanA !== 0 ? ((meanB - meanA) / meanA) * 100 : 0,
    }
  })

  // 生成趋势数据：每个指标一个趋势图
  const trendData = experiment.value.metrics.map((m: any) => {
    const dataA: (number | null)[] = []
    const dataB: (number | null)[] = []

    allDates.forEach((date: string) => {
      const recordA = sortedRecords.find((r: any) => r.date === date && r.groupIndex === 0)
      const recordB = sortedRecords.find((r: any) => r.date === date && r.groupIndex === 1)

      const valueA = recordA?.values?.find((v: any) => v.metricId === m.id)?.value
      const valueB = recordB?.values?.find((v: any) => v.metricId === m.id)?.value

      dataA.push(valueA !== undefined && typeof valueA === 'number' ? valueA : null)
      dataB.push(valueB !== undefined && typeof valueB === 'number' ? valueB : null)
    })

    return {
      metricId: m.id,
      metricName: m.name,
      data: {
        categories: dateLabels,
        series: [
          { name: 'A组', data: dataA },
          { name: 'B组', data: dataB },
        ],
      },
    }
  })

  // 生成对比柱状图数据：所有指标的均值对比
  const comparisonChartData = {
    categories: metricComparisons.map((c: any) => c.metricName),
    series: [
      {
        name: 'A组',
        data: metricComparisons.map((c: any) => Number(c.groupA.mean.toFixed(1))),
      },
      {
        name: 'B组',
        data: metricComparisons.map((c: any) => Number(c.groupB.mean.toFixed(1))),
      },
    ],
  }

  // 生成核心结论
  const mainMetric = metricComparisons[0]
  let conclusion = ''
  if (mainMetric) {
    const diff = mainMetric.difference
    const direction = diff < 0 ? '降低' : '上升'
    const unitStr = mainMetric.unit || ''
    conclusion = `${experiment.value.name}的${mainMetric.metricName}平均${direction}了${Math.abs(diff).toFixed(1)}${unitStr}`
  } else {
    conclusion = '实验数据已收集完成，请查看详细对比'
  }

  // 生成意外发现
  const unexpectedFindings: string[] = []

  // 发现1：变化最大的指标
  const maxChangeMetric = [...metricComparisons].sort(
    (a: any, b: any) => Math.abs(b.percentChange) - Math.abs(a.percentChange)
  )[0]
  if (maxChangeMetric && Math.abs(maxChangeMetric.percentChange) > 5) {
    const direction = maxChangeMetric.difference > 0 ? '上升' : '下降'
    unexpectedFindings.push(
      `${maxChangeMetric.metricName}变化最为显著，B组相比A组${direction}了${Math.abs(maxChangeMetric.percentChange).toFixed(1)}%`
    )
  }

  // 发现2：数据完整度差异
  const totalA = sortedRecords.filter((r: any) => r.groupIndex === 0).length
  const totalB = sortedRecords.filter((r: any) => r.groupIndex === 1).length
  if (Math.abs(totalA - totalB) >= 2) {
    const moreGroup = totalA > totalB ? 'A组' : 'B组'
    unexpectedFindings.push(`${moreGroup}的记录数量更多，可能会影响对比的公平性`)
  }

  // 发现3：反向结果（如果有预期方向）
  const reversedMetrics = metricComparisons.filter((m: any) => {
    // 对于体重、饥饿感、焦虑感等，通常希望数值降低
    const lowerIsBetter = ['体重', '饥饿感', '焦虑感'].some((k) => m.metricName.includes(k))
    if (lowerIsBetter) return m.difference > 0
    // 对于精力、心情、睡眠质量等，通常希望数值升高
    const higherIsBetter = ['精力', '心情', '睡眠质量', '专注力', '皮肤'].some((k) => m.metricName.includes(k))
    if (higherIsBetter) return m.difference < 0
    return false
  })
  if (reversedMetrics.length > 0) {
    const names = reversedMetrics.map((m: any) => m.metricName).join('、')
    unexpectedFindings.push(`${names}的实验结果与预期方向相反，值得关注`)
  }

  // 可信度评级（基于数据完整度）
  const expectedRecords = experiment.value.duration * 2 // A/B 交替，每天一组
  const recordRate = records.length / expectedRecords
  let confidenceLevel = 'D'
  if (recordRate >= 0.9) confidenceLevel = 'A'
  else if (recordRate >= 0.7) confidenceLevel = 'B'
  else if (recordRate >= 0.5) confidenceLevel = 'C'

  report.value = {
    id: generateId(),
    experimentId: experimentId.value,
    conclusion,
    metricComparisons,
    trendData,
    comparisonChartData,
    unexpectedFindings,
    confidenceLevel,
    generatedAt: new Date().toISOString(),
  }
}

/**
 * 导出实验数据到剪贴板
 */
function exportData() {
  const data = {
    experiment: experiment.value,
    records: recordStorage.getByExperiment(experimentId.value),
    report: report.value,
    exportedAt: new Date().toISOString(),
  }

  const jsonStr = JSON.stringify(data, null, 2)
  uni.setClipboardData({
    data: jsonStr,
    success: () => {
      uni.showToast({ title: '数据已复制到剪贴板', icon: 'none' })
    },
  })
}

/**
 * 返回上一页
 */
function goBack() {
  uni.navigateBack()
}

/**
 * 生成唯一 ID
 */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}
</script>

<style lang="scss" scoped>
.report-page {
  min-height: 100vh;
  background-color: #F7F5F2;
  padding-bottom: 40rpx;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
  background-color: #FFFFFF;
}

.back-btn {
  font-size: 36rpx;
  color: #1A1A1A;
  width: 60rpx;
}

.nav-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.nav-placeholder {
  width: 60rpx;
}

.content {
  padding: 32rpx;
}

.info-section {
  margin-bottom: 24rpx;
}

.report-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 8rpx;
}

.report-date {
  font-size: 26rpx;
  color: #999999;
}

.conclusion-card,
.comparison-card,
.findings-card,
.chart-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.conclusion-card {
  border-left: 8rpx solid #5A8F7B;
}

.card-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 16rpx;
}

.conclusion-text {
  font-size: 32rpx;
  color: #1A1A1A;
  line-height: 1.6;
  display: block;
  margin-bottom: 16rpx;
}

.confidence-badge {
  display: inline-block;
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  font-weight: 600;
}

.confidence-badge.A {
  background-color: #E8F5E9;
  color: #5A8F7B;
}

.confidence-badge.B {
  background-color: #FFF8E7;
  color: #D4A574;
}

.confidence-badge.C {
  background-color: #FFF3E0;
  color: #E8913A;
}

.confidence-badge.D {
  background-color: #FFEBEE;
  color: #C75B5B;
}

/* 图表区域 */
.chart-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.chart-item {
  display: flex;
  flex-direction: column;
}

.chart-title {
  font-size: 26rpx;
  color: #666666;
  margin-bottom: 12rpx;
}

/* 指标对比详情 */
.comparison-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.comparison-item {
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #F0F0F0;
}

.comparison-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.comparison-item .metric-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 12rpx;
}

.comparison-values {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.value-group {
  text-align: center;
  flex: 1;
}

.group-label {
  font-size: 22rpx;
  color: #999999;
  display: block;
}

.group-value {
  font-size: 40rpx;
  font-weight: 700;
  color: #1A1A1A;
  display: block;
  margin-top: 4rpx;
}

.group-count {
  font-size: 20rpx;
  color: #CCCCCC;
  display: block;
  margin-top: 4rpx;
}

.value-diff {
  text-align: center;
  flex: 1;
}

.value-diff text {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
}

.value-diff .positive {
  color: #C75B5B;
}

.value-diff .negative {
  color: #5A8F7B;
}

.percent {
  font-size: 24rpx !important;
  color: #999999 !important;
  font-weight: 400 !important;
  margin-top: 4rpx;
}

/* 意外发现 */
.finding-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.finding-item {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.5;
}

/* 导出按钮 */
.export-section {
  padding: 0 32rpx;
}

.export-btn {
  width: 100%;
  height: 96rpx;
  background-color: #FFFFFF;
  color: #5A8F7B;
  font-size: 32rpx;
  font-weight: 600;
  border-radius: 12rpx;
  border: 2rpx solid #5A8F7B;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
