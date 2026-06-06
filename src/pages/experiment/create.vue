<template>
  <view class="create-page">
    <view class="nav-bar">
      <text class="back-btn" @click="goBack">←</text>
      <text class="nav-title">创建实验</text>
      <view class="nav-placeholder"></view>
    </view>

    <view class="content" v-if="template">
      <!-- 模板信息 -->
      <view class="info-card">
        <text class="template-name">{{ template.name }}</text>
        <text class="template-desc">{{ template.description }}</text>
      </view>

      <!-- 周期选择 -->
      <view class="form-section">
        <text class="section-title">实验周期</text>
        <view class="duration-options">
          <view
            class="duration-option"
            v-for="d in [7, 14, 21, 30]"
            :key="d"
            :class="{ active: duration === d }"
            @click="duration = d"
          >
            <text>{{ d }}天</text>
          </view>
        </view>
      </view>

      <!-- 提醒时间 -->
      <view class="form-section">
        <text class="section-title">每日提醒时间</text>
        <picker mode="time" :value="reminderTime" @change="onTimeChange">
          <view class="time-picker">
            <text>{{ reminderTime }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>

      <!-- 指标预览 -->
      <view class="form-section">
        <text class="section-title">需要记录的指标</text>
        <view class="metric-list">
          <view class="metric-item" v-for="m in template.metrics" :key="m.id">
            <text class="metric-dot" :class="{ required: m.required }">●</text>
            <text>{{ m.name }} {{ m.unit ? '(' + m.unit + ')' : '' }}</text>
            <text class="metric-type">{{ getTypeLabel(m.type) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view class="footer safe-area-bottom">
      <button class="submit-btn" @click="createExperiment">开始实验</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { templateStorage, experimentStorage, settingsStorage } from '@/utils/storage'
import { requestSubscribeMessage } from '@/utils/reminder'

const templateId = ref('')
const template = ref<any>(null)
const duration = ref(14)
const reminderTime = ref('21:00')

onMounted(() => {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1] as any
  const id = current?.options?.templateId
  if (id) {
    templateId.value = id
    const templates = templateStorage.getAll()
    template.value = templates.find((t: any) => t.id === id)
    if (template.value) {
      duration.value = template.value.duration
    }
  }
  // 加载已保存的提醒时间
  const settings = settingsStorage.get()
  reminderTime.value = settings.reminderTime
})

function onTimeChange(e: any) {
  reminderTime.value = e.detail.value
}

function getTypeLabel(type: string): string {
  const map: Record<string, string> = {
    number: '数字',
    slider: '滑块',
    yes_no: '是/否',
    text: '文本',
    photo: '照片',
  }
  return map[type] || type
}

async function createExperiment() {
  if (!template.value) return

  const today = new Date()
  const endDate = new Date(today)
  endDate.setDate(today.getDate() + duration.value - 1)

  const experiment = {
    id: generateId(),
    templateId: template.value.id,
    name: template.value.name,
    status: 'active',
    startDate: today.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
    duration: duration.value,
    mode: template.value.mode,
    metrics: template.value.metrics,
    groups: template.value.groups,
    reminderTime: reminderTime.value,
  }

  experimentStorage.save(experiment)
  settingsStorage.save({ reminderTime: reminderTime.value })

  // 申请订阅消息权限
  const subscribed = await requestSubscribeMessage()
  if (subscribed) {
    console.log('用户同意订阅消息')
  }

  uni.showToast({
    title: '实验创建成功！',
    icon: 'success',
  })

  setTimeout(() => {
    uni.switchTab({ url: '/pages/home/index' })
  }, 1500)
}

function goBack() {
  uni.navigateBack()
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}
</script>

<style lang="scss" scoped>
.create-page {
  min-height: 100vh;
  background-color: #F7F5F2;
  padding-bottom: 160rpx;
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

.info-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.template-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 12rpx;
}

.template-desc {
  font-size: 28rpx;
  color: #666666;
}

.form-section {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 24rpx;
}

.duration-options {
  display: flex;
  gap: 16rpx;
}

.duration-option {
  flex: 1;
  height: 80rpx;
  background-color: #F7F5F2;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #666666;
}

.duration-option.active {
  background-color: #5A8F7B;
  color: #FFFFFF;
}

.time-picker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  font-size: 32rpx;
  color: #1A1A1A;
  border-bottom: 1rpx solid #F0F0F0;
}

.arrow {
  color: #999999;
  font-size: 32rpx;
}

.metric-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 28rpx;
  color: #1A1A1A;
}

.metric-dot {
  color: #5A8F7B;
  font-size: 24rpx;
}

.metric-dot.required {
  color: #C75B5B;
}

.metric-type {
  margin-left: auto;
  font-size: 24rpx;
  color: #999999;
  background-color: #F7F5F2;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}

.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background-color: #FFFFFF;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.submit-btn {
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
}
</style>
