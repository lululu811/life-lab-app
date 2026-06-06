<template>
  <view class="detail-page">
    <view class="nav-bar">
      <text class="back-btn" @click="goBack">←</text>
      <text class="nav-title">实验详情</text>
      <view class="nav-placeholder"></view>
    </view>

    <view class="content" v-if="experiment">
      <!-- 进度环 -->
      <view class="progress-card">
        <view class="progress-ring">
          <text class="progress-text">{{ progress }}%</text>
        </view>
        <text class="progress-label">Day {{ currentDay }} / {{ experiment.duration }}</text>
      </view>

      <!-- 日历 -->
      <view class="calendar-card">
        <text class="card-title">记录日历</text>
        <view class="calendar-grid">
          <view
            class="calendar-day"
            v-for="day in experiment.duration"
            :key="day"
            :class="{
              recorded: hasRecord(day),
              today: day === currentDay,
              missed: day < currentDay && !hasRecord(day),
            }"
          >
            <text>{{ day }}</text>
          </view>
        </view>
      </view>

      <!-- 日志列表 -->
      <view class="logs-card">
        <text class="card-title">每日日志</text>
        <view class="log-list">
          <view class="log-item" v-for="record in records" :key="record.id">
            <text class="log-date">Day {{ record.dayNumber }} · {{ record.date }}</text>
            <view class="log-values">
              <text v-for="v in record.values.slice(0, 3)" :key="v.metricId">
                {{ getMetricName(v.metricId) }}: {{ v.value }}
              </text>
            </view>
          </view>
        </view>
      </view>

      <!-- 查看报告按钮 -->
      <button
        class="report-btn"
        v-if="experiment.status === 'completed'"
        @click="goToReport"
      >
        查看实验报告
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { experimentStorage, recordStorage } from '@/utils/storage'

const experimentId = ref('')
const experiment = ref<any>(null)
const records = ref<any[]>([])

const currentDay = computed(() => {
  if (!experiment.value) return 1
  const start = new Date(experiment.value.startDate)
  const today = new Date()
  const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return Math.min(diff + 1, experiment.value.duration)
})

const progress = computed(() => {
  if (!experiment.value) return 0
  return Math.round((currentDay.value / experiment.value.duration) * 100)
})

onMounted(() => {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1] as any
  const id = current?.options?.experimentId
  if (id) {
    experimentId.value = id
    loadData()
  }
})

function loadData() {
  experiment.value = experimentStorage.getById(experimentId.value)
  records.value = recordStorage.getByExperiment(experimentId.value)
}

function hasRecord(day: number): boolean {
  return records.value.some((r) => r.dayNumber === day)
}

function getMetricName(metricId: string): string {
  const metric = experiment.value?.metrics.find((m: any) => m.id === metricId)
  return metric?.name || metricId
}

function goToReport() {
  uni.navigateTo({
    url: `/pages/report/index?experimentId=${experimentId.value}`,
  })
}

function goBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background-color: #F7F5F2;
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

.progress-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 24rpx;
}

.progress-ring {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  border: 16rpx solid #F0F0F0;
  border-top-color: #5A8F7B;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
}

.progress-text {
  font-size: 48rpx;
  font-weight: 700;
  color: #5A8F7B;
}

.progress-label {
  font-size: 28rpx;
  color: #666666;
}

.calendar-card,
.logs-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 24rpx;
}

.calendar-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.calendar-day {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #F7F5F2;
  font-size: 24rpx;
  color: #666666;
}

.calendar-day.recorded {
  background-color: #5A8F7B;
  color: #FFFFFF;
}

.calendar-day.today {
  border: 2rpx solid #5A8F7B;
  color: #5A8F7B;
}

.calendar-day.missed {
  background-color: #FFF3E0;
  color: #D4A574;
}

.log-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.log-item {
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #F0F0F0;
}

.log-date {
  font-size: 26rpx;
  color: #999999;
  display: block;
  margin-bottom: 8rpx;
}

.log-values {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  font-size: 28rpx;
  color: #1A1A1A;
}

.report-btn {
  width: 100%;
  height: 96rpx;
  background-color: #5A8F7B;
  color: #FFFFFF;
  font-size: 32rpx;
  font-weight: 600;
  border-radius: 12rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 24rpx;
}
</style>
