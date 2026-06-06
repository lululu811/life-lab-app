<template>
  <view class="chart-container">
    <!-- 趋势折线图 -->
    <qiun-data-charts
      v-if="type === 'line' && chartData"
      type="line"
      :opts="lineOpts"
      :chartData="chartData"
      :ontouch="true"
      canvas2d
      :canvasId="canvasId"
    />
    <!-- 对比柱状图 -->
    <qiun-data-charts
      v-if="type === 'column' && chartData"
      type="column"
      :opts="columnOpts"
      :chartData="chartData"
      canvas2d
      :canvasId="canvasId"
    />
    <!-- 无数据提示 -->
    <view v-if="!chartData" class="empty-tip">
      <text class="empty-text">暂无数据</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

/**
 * 实验图表组件
 * 基于 ucharts 封装，支持趋势折线图和对比柱状图
 */
const props = defineProps<{
  /** 图表类型：line-折线图(趋势) column-柱状图(对比) */
  type: 'line' | 'column'
  /** 图表数据，需符合 ucharts 格式 */
  data: any
  /** canvasId，用于微信小程序渲染 */
  canvasId?: string
}>()

// 生成唯一 canvasId（若未传入）
const canvasId = computed(() => props.canvasId || `chart-${props.type}-${Date.now()}`)

// 图表数据（校验后返回）
const chartData = computed(() => {
  if (!props.data || !props.data.categories || !props.data.series) return null
  return props.data
})

// 折线图配置（趋势图）
const lineOpts = computed(() => ({
  // 配色：A组绿色，B组棕色
  color: ['#5A8F7B', '#D4A574'],
  padding: [15, 10, 0, 15],
  enableScroll: true,
  legend: {
    show: true,
    position: 'top',
    lineHeight: 24,
    fontSize: 12,
  },
  xAxis: {
    disableGrid: true,
    scrollShow: true,
    itemCount: 7,
    fontSize: 11,
    color: '#999999',
  },
  yAxis: {
    gridType: 'dash',
    dashLength: 4,
    gridColor: '#EEEEEE',
    fontSize: 11,
    color: '#999999',
  },
  extra: {
    line: {
      type: 'straight',
      width: 2,
      activeType: 'hollow',
    },
    tooltip: {
      showBox: true,
      bgColor: '#000000',
      bgOpacity: 0.7,
      fontSize: 12,
      lineHeight: 18,
      fontColor: '#FFFFFF',
    },
  },
}))

// 柱状图配置（对比图）
const columnOpts = computed(() => ({
  // 配色：A组绿色，B组棕色
  color: ['#5A8F7B', '#D4A574'],
  padding: [15, 15, 0, 5],
  enableScroll: false,
  legend: {
    show: true,
    position: 'top',
    lineHeight: 24,
    fontSize: 12,
  },
  xAxis: {
    disableGrid: true,
    fontSize: 12,
    color: '#666666',
  },
  yAxis: {
    gridType: 'dash',
    dashLength: 4,
    gridColor: '#EEEEEE',
    fontSize: 11,
    color: '#999999',
  },
  extra: {
    column: {
      type: 'group',
      width: 20,
      activeBgColor: '#000000',
      activeBgOpacity: 0.08,
      // 柱状图间距
      seriesGap: 4,
    },
    tooltip: {
      showBox: true,
      bgColor: '#000000',
      bgOpacity: 0.7,
      fontSize: 12,
      lineHeight: 18,
      fontColor: '#FFFFFF',
    },
  },
}))
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 400rpx;
}

.empty-tip {
  width: 100%;
  height: 400rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}
</style>
