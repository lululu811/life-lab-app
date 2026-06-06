<template>
  <view class="home-page">
    <!-- 自定义导航栏 -->
    <view class="nav-bar">
      <text class="nav-title font-brand">🔬 Life Lab</text>
      <view class="add-btn" @click="goToTemplates">
        <text class="add-icon">+</text>
      </view>
    </view>

    <!-- 进行中的实验 -->
    <view class="section" v-if="activeExperiments.length > 0">
      <view class="section-header">
        <text class="section-title">进行中的实验</text>
        <text class="section-count">{{ activeExperiments.length }}个</text>
      </view>
      <view
        class="experiment-card active"
        v-for="exp in activeExperiments"
        :key="exp.id"
        @click="goToRecord(exp.id)"
      >
        <view class="card-header">
          <view class="card-title-area">
            <text class="card-title">{{ exp.name }}</text>
            <text class="card-day">Day {{ getCurrentDay(exp) }}/{{ exp.duration }}</text>
          </view>
          <view
            class="record-badge"
            :class="{ recorded: hasTodayRecord(exp.id) }"
          >
            {{ hasTodayRecord(exp.id) ? '已记录' : '未记录' }}
          </view>
        </view>
        <view class="progress-bar">
          <view
            class="progress-fill"
            :class="{ 'progress-animated': progressAnimated[exp.id] }"
            :style="{ width: (progressAnimated[exp.id] ? getProgress(exp) : 0) + '%' }"
          ></view>
        </view>
        <view class="card-footer">
          <text class="progress-text">进度 {{ Math.round(getProgress(exp)) }}%</text>
          <button
            class="record-btn"
            v-if="!hasTodayRecord(exp.id)"
            @click.stop="goToRecord(exp.id)"
          >
            立即记录
          </button>
          <text v-else class="record-done">今日已完成 ✓</text>
        </view>
      </view>
    </view>

    <!-- 已完成的实验 -->
    <view class="section" v-if="completedExperiments.length > 0">
      <view class="section-header">
        <text class="section-title">已完成的实验</text>
        <text class="section-count">{{ completedExperiments.length }}个</text>
      </view>
      <view class="completed-list">
        <view
          class="experiment-card completed"
          v-for="exp in completedExperiments"
          :key="exp.id"
          @click="goToReport(exp.id)"
        >
          <view class="completed-main">
            <text class="completed-name">{{ exp.name }}</text>
            <text class="completed-date">{{ exp.startDate }} ~ {{ exp.endDate }}</text>
          </view>
          <view class="completed-action">
            <text class="action-text">查看报告</text>
            <text class="action-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-if="activeExperiments.length === 0 && completedExperiments.length === 0">
      <image class="empty-illustration" src="/static/illustrations/empty_no_experiments.png" mode="widthFix" />
      <text class="empty-title">开始你的第一个实验</text>
      <text class="empty-subtitle">用 14 天，用数据回答你的好奇心</text>
      <button class="primary-btn" @click="goToTemplates">开始实验</button>
    </view>

    <!-- 热门实验入口（始终显示） -->
    <view class="section hot-section">
      <view class="section-header">
        <text class="section-title">热门实验</text>
        <text class="section-more" @click="goToTemplates">查看更多 ›</text>
      </view>
      <scroll-view class="template-scroll" scroll-x>
        <view
          class="template-chip"
          v-for="t in hotTemplates"
          :key="t.id"
          @click="quickStart(t.id)"
        >
          <text class="template-name">{{ t.name }}</text>
          <text class="template-duration">{{ t.duration }}天</text>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { experimentStorage, recordStorage, templateStorage } from '@/utils/storage'

const experiments = ref<any[]>([])
const records = ref<Record<string, any[]>>({})
const templates = ref<any[]>([])

const progressAnimated = ref<Record<string, boolean>>({})
const statusTransition = ref<Record<string, boolean>>({})
const lastRecordStatus = ref<Record<string, boolean>>({})

const activeExperiments = computed(() =>
  experiments.value.filter((e) => e.status === 'active')
)

const completedExperiments = computed(() =>
  experiments.value.filter((e) => e.status === 'completed')
)

const hotTemplates = computed(() => templates.value.slice(0, 4))

onMounted(() => {
  loadData()
})

onShow(() => {
  loadData()
  setTimeout(() => {
    triggerAnimations()
  }, 100)
})

function loadData() {
  experiments.value = experimentStorage.getAll()
  records.value = recordStorage.getAll()
  templates.value = templateStorage.getAll()
}

function triggerAnimations() {
  activeExperiments.value.forEach((exp) => {
    const expId = exp.id
    const currentlyRecorded = hasTodayRecord(expId)
    const wasRecorded = lastRecordStatus.value[expId] || false

    if (currentlyRecorded && !wasRecorded) {
      statusTransition.value[expId] = true
      setTimeout(() => {
        statusTransition.value[expId] = false
      }, 400)
    }

    lastRecordStatus.value[expId] = currentlyRecorded
    progressAnimated.value[expId] = false
    setTimeout(() => {
      progressAnimated.value[expId] = true
    }, 50)
  })
}

function getCurrentDay(exp: any): number {
  const start = new Date(exp.startDate)
  const today = new Date()
  const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return Math.min(diff + 1, exp.duration)
}

function getProgress(exp: any): number {
  return (getCurrentDay(exp) / exp.duration) * 100
}

function hasTodayRecord(expId: string): boolean {
  const today = new Date().toISOString().split('T')[0]
  const expRecords = records.value[expId] || []
  return expRecords.some((r) => r.date === today)
}

function goToRecord(expId: string) {
  uni.navigateTo({
    url: `/pages/record/index?experimentId=${expId}`,
    animationType: 'slide-in-bottom',
    animationDuration: 300,
  })
}

function goToReport(expId: string) {
  uni.navigateTo({ url: `/pages/report/index?experimentId=${expId}` })
}

function goToTemplates() {
  uni.navigateTo({ url: '/pages/templates/index' })
}

function quickStart(templateId: string) {
  uni.navigateTo({ url: `/pages/experiment/create?templateId=${templateId}` })
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  background-color: #F7F5F2;
  padding-bottom: 40rpx;
}

/* 导航栏 */
.nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 32rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
  background-color: #FFFFFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.add-btn {
  width: 64rpx;
  height: 64rpx;
  background-color: #5A8F7B;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-icon {
  font-size: 40rpx;
  color: #FFFFFF;
  font-weight: 300;
  line-height: 1;
}

/* 区块 */
.section {
  margin-top: 32rpx;
  padding: 0 32rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.section-count {
  font-size: 24rpx;
  color: #999999;
  background-color: #F0F0F0;
  padding: 4rpx 16rpx;
  border-radius: 12rpx;
}

.section-more {
  font-size: 26rpx;
  color: #5A8F7B;
}

/* 进行中的实验卡片 */
.experiment-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.experiment-card.active {
  border-left: 6rpx solid #5A8F7B;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20rpx;
}

.card-title-area {
  flex: 1;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 8rpx;
}

.card-day {
  font-size: 24rpx;
  color: #999999;
}

.record-badge {
  font-size: 22rpx;
  color: #D4A574;
  background-color: #FFF8E7;
  padding: 8rpx 20rpx;
  border-radius: 8rpx;
  font-weight: 500;
}

.record-badge.recorded {
  color: #5A8F7B;
  background-color: #E8F5E9;
}

/* 进度条 */
.progress-bar {
  height: 8rpx;
  background-color: #F0F0F0;
  border-radius: 4rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}

.progress-fill {
  height: 100%;
  background-color: #5A8F7B;
  border-radius: 4rpx;
  width: 0%;
}

.progress-fill.progress-animated {
  transition: width 800ms ease-out;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-text {
  font-size: 24rpx;
  color: #999999;
}

.record-btn {
  margin: 0;
  padding: 12rpx 32rpx;
  background-color: #5A8F7B;
  color: #FFFFFF;
  font-size: 26rpx;
  border-radius: 12rpx;
  border: none;
  line-height: 1.5;
}

.record-done {
  font-size: 24rpx;
  color: #5A8F7B;
  font-weight: 500;
}

/* 已完成的实验 */
.completed-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.experiment-card.completed {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 32rpx;
  opacity: 1;
  border-left: 6rpx solid #D4A574;
}

.completed-main {
  flex: 1;
}

.completed-name {
  font-size: 30rpx;
  font-weight: 500;
  color: #1A1A1A;
  display: block;
  margin-bottom: 8rpx;
}

.completed-date {
  font-size: 22rpx;
  color: #999999;
}

.completed-action {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.action-text {
  font-size: 26rpx;
  color: #5A8F7B;
}

.action-arrow {
  font-size: 32rpx;
  color: #5A8F7B;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 32rpx;
  text-align: center;
}

.empty-illustration {
  width: 400rpx;
  margin-bottom: 32rpx;
}

.empty-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #1A1A1A;
  margin-bottom: 12rpx;
}

.empty-subtitle {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 48rpx;
}

.primary-btn {
  width: 400rpx;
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
}

/* 热门实验 */
.hot-section {
  margin-top: 48rpx;
}

.template-scroll {
  white-space: nowrap;
}

.template-chip {
  display: inline-flex;
  flex-direction: column;
  padding: 24rpx 32rpx;
  background-color: #FFFFFF;
  border-radius: 16rpx;
  margin-right: 20rpx;
  min-width: 200rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.template-name {
  font-size: 26rpx;
  color: #1A1A1A;
  font-weight: 500;
  margin-bottom: 8rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 240rpx;
}

.template-duration {
  font-size: 22rpx;
  color: #999999;
}
</style>
