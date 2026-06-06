<template>
  <view class="record-page" :class="{ 'page-shake': animationState === 'shake' }">
    <!-- 顶部导航 -->
    <view class="nav-bar">
      <text class="back-btn" @click="goBack">← 返回</text>
      <text class="nav-title">Day {{ currentDay }} / {{ experiment?.duration }}</text>
    </view>

    <!-- 实验信息 -->
    <view class="experiment-info" v-if="experiment">
      <text class="exp-name">🧪 {{ experiment.name }}</text>
      <text class="exp-group">
        今天是：{{ currentGroup?.label }} {{ currentGroupIndex === 0 ? '☀️' : '🌙' }}
      </text>
    </view>

    <!-- 指标输入区 -->
    <view class="metrics-container" v-if="experiment">
      <view class="metric-card" v-for="metric in experiment.metrics" :key="metric.id">
        <text class="metric-name">{{ metric.name }}</text>
        <text class="metric-required" v-if="metric.required">*</text>

        <!-- 数字输入 -->
        <view class="number-input" v-if="metric.type === 'number'">
          <view class="number-display">
            <text class="number-value font-mono">{{ getMetricValue(metric.id) }}</text>
            <text class="number-unit" v-if="metric.unit">{{ metric.unit }}</text>
          </view>
          <view class="number-controls">
            <button class="control-btn" @click="adjustNumber(metric.id, -(metric.step || 0.1))">−</button>
            <button class="control-btn" @click="adjustNumber(metric.id, metric.step || 0.1)">+</button>
          </view>
        </view>

        <!-- 滑块输入 -->
        <view class="slider-input" v-if="metric.type === 'slider'">
          <view class="slider-labels">
            <text>{{ metric.labels?.[0] }}</text>
            <text class="slider-value">{{ getMetricValue(metric.id) || metric.min }}</text>
            <text>{{ metric.labels?.[1] }}</text>
          </view>
          <slider
            :min="metric.min || 1"
            :max="metric.max || 10"
            :step="1"
            :value="getMetricValue(metric.id) || metric.min || 1"
            @change="(e: any) => setMetricValue(metric.id, e.detail.value)"
            activeColor="#5A8F7B"
            backgroundColor="#F0F0F0"
            block-size="28"
          />
        </view>

        <!-- 是/否输入 -->
        <view class="yesno-input" v-if="metric.type === 'yes_no'">
          <button
            class="yesno-btn"
            :class="{ active: getMetricValue(metric.id) === true }"
            @click="setMetricValue(metric.id, true)"
          >
            是
          </button>
          <button
            class="yesno-btn"
            :class="{ active: getMetricValue(metric.id) === false }"
            @click="setMetricValue(metric.id, false)"
          >
            否
          </button>
        </view>

        <!-- 文本输入 -->
        <view class="text-input" v-if="metric.type === 'text'">
          <textarea
            class="text-area"
            :placeholder="metric.description || '添加备注...'"
            v-model="textValues[metric.id]"
            maxlength="200"
          />
          <text class="text-count">{{ (textValues[metric.id] || '').length }}/200</text>
        </view>

        <!-- 拍照 -->
        <view class="photo-input" v-if="metric.type === 'photo'">
          <view class="photo-grid">
            <view class="photo-item" v-for="(photo, idx) in photos" :key="idx">
              <image :src="photo" mode="aspectFill" class="photo-preview" />
              <text class="photo-delete" @click="removePhoto(idx)">×</text>
            </view>
            <view class="photo-add" @click="takePhoto" v-if="photos.length < 3">
              <text class="photo-add-icon">📷</text>
              <text class="photo-add-text">拍一张</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 备注 -->
    <view class="note-section">
      <text class="section-label">📝 备注（可选）</text>
      <textarea
        class="note-area"
        placeholder="今天有什么特别的发现？"
        v-model="note"
        maxlength="500"
      />
    </view>

    <!-- 完成按钮 -->
    <view class="footer safe-area-bottom">
      <button
        class="submit-btn"
        :class="{ 'btn-disabled': !canSubmit, 'btn-shrink': animationState === 'button-shrink' }"
        :disabled="!canSubmit || isAnimating"
        @click="submitRecord"
      >
        {{ isEditing ? '更新记录' : '✅ 记录完成' }}
      </button>
    </view>

    <!-- 完成动画遮罩层 -->
    <view class="completion-overlay" v-if="animationState !== 'idle'" :class="{ 'fade-out': animationState === 'fade-out' }">
      <!-- ✅ 图标 -->
      <view class="checkmark-wrapper" v-if="showCheckmark">
        <text class="checkmark-icon">✅</text>
      </view>
      <!-- 完成文字 -->
      <view class="completion-text-wrapper" v-if="showCompletionText">
        <text class="completion-text">记录完成！</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { experimentStorage, recordStorage } from '@/utils/storage'

const experimentId = ref('')
const experiment = ref<any>(null)
const currentDay = ref(1)
const currentGroupIndex = ref(0)
const metricValues = ref<Record<string, any>>({})
const textValues = ref<Record<string, string>>({})
const photos = ref<string[]>([])
const note = ref('')
const isEditing = ref(false)
const existingRecord = ref<any>(null)

// 动画状态控制
const animationState = ref<'idle' | 'button-shrink' | 'checkmark' | 'shake' | 'text-show' | 'fade-out'>('idle')
const isAnimating = computed(() => animationState.value !== 'idle')
const showCheckmark = computed(() => ['checkmark', 'shake', 'text-show', 'fade-out'].includes(animationState.value))
const showCompletionText = computed(() => ['text-show', 'fade-out'].includes(animationState.value))

const currentGroup = computed(() => {
  if (!experiment.value?.groups) return null
  return experiment.value.groups[currentGroupIndex.value]
})

const canSubmit = computed(() => {
  if (!experiment.value?.metrics) return false
  return experiment.value.metrics.every((m: any) => {
    if (!m.required) return true
    const val = metricValues.value[m.id]
    return val !== undefined && val !== null && val !== ''
  })
})

onMounted(() => {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1] as any
  const id = current?.options?.experimentId
  if (id) {
    experimentId.value = id
    loadExperiment()
  }
})

function loadExperiment() {
  const exp = experimentStorage.getById(experimentId.value)
  if (!exp) {
    uni.showToast({ title: '实验不存在', icon: 'none' })
    return
  }
  experiment.value = exp

  // 计算当前天数
  const start = new Date(exp.startDate)
  const today = new Date()
  const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  currentDay.value = Math.min(diff + 1, exp.duration)

  // 计算当前分组（A/B 交替）
  if (exp.mode === 'ab_alternate') {
    currentGroupIndex.value = (currentDay.value - 1) % 2
  }

  // 检查今日是否已记录
  const todayStr = today.toISOString().split('T')[0]
  const records = recordStorage.getByExperiment(exp.id)
  existingRecord.value = records.find((r: any) => r.date === todayStr)

  if (existingRecord.value) {
    isEditing.value = true
    // 回填数据
    existingRecord.value.values.forEach((v: any) => {
      metricValues.value[v.metricId] = v.value
    })
    note.value = existingRecord.value.note || ''
    photos.value = existingRecord.value.photos || []
  }
}

function getMetricValue(metricId: string): any {
  return metricValues.value[metricId]
}

function setMetricValue(metricId: string, value: any) {
  metricValues.value[metricId] = value
}

function adjustNumber(metricId: string, delta: number) {
  const current = (metricValues.value[metricId] as number) || 0
  const metric = experiment.value?.metrics.find((m: any) => m.id === metricId)
  const step = metric?.step || 0.1
  const newValue = Math.round((current + delta) * (1 / step)) / (1 / step)
  metricValues.value[metricId] = newValue
}

function takePhoto() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera', 'album'],
    success: (res: any) => {
      photos.value.push(res.tempFilePaths[0])
    },
  })
}

function removePhoto(index: number) {
  photos.value.splice(index, 1)
}

/**
 * 提交记录并触发动画序列
 * 动画序列总时长约 2.5s：
 * 1. 0-300ms：按钮缩小消失
 * 2. 300-800ms：✅ 图标放大弹出
 * 3. 800-1200ms：页面震动
 * 4. 1200-2000ms：文字淡入上滑
 * 5. 2000-2500ms：淡出并返回首页
 */
function submitRecord() {
  if (!canSubmit.value || isAnimating.value) return

  // 先保存数据
  const today = new Date().toISOString().split('T')[0]
  const values = experiment.value.metrics.map((m: any) => ({
    metricId: m.id,
    value: metricValues.value[m.id],
  }))

  const record = {
    id: existingRecord.value?.id || generateId(),
    experimentId: experimentId.value,
    date: today,
    dayNumber: currentDay.value,
    groupIndex: currentGroupIndex.value,
    values,
    note: note.value,
    photos: photos.value,
  }

  const success = recordStorage.save(record)
  if (!success) {
    uni.showToast({ title: '保存失败', icon: 'none' })
    return
  }

  // 触发短震动反馈
  uni.vibrateShort({ type: 'light' })

  // 开始动画序列
  startCompletionAnimation()
}

function startCompletionAnimation() {
  // 阶段 1：按钮缩小（0-300ms）
  animationState.value = 'button-shrink'

  setTimeout(() => {
    // 阶段 2：✅ 弹出（300-800ms）
    animationState.value = 'checkmark'
  }, 300)

  setTimeout(() => {
    // 阶段 3：页面震动（800-1200ms）
    animationState.value = 'shake'
  }, 800)

  setTimeout(() => {
    // 阶段 4：文字显示（1200-2000ms）
    animationState.value = 'text-show'
  }, 1200)

  setTimeout(() => {
    // 阶段 5：淡出并返回（2000-2500ms）
    animationState.value = 'fade-out'
  }, 2000)

  setTimeout(() => {
    // 动画结束，返回首页
    uni.navigateBack()
  }, 2500)
}

function goBack() {
  uni.navigateBack()
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}
</script>

<style lang="scss" scoped>
.record-page {
  min-height: 100vh;
  background-color: #F7F5F2;
  padding-bottom: 160rpx;
}

.nav-bar {
  display: flex;
  align-items: center;
  padding: 24rpx 32rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
  background-color: #FFFFFF;
}

.back-btn {
  font-size: 28rpx;
  color: #5A8F7B;
  margin-right: 24rpx;
}

.nav-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.experiment-info {
  padding: 32rpx;
  background-color: #FFFFFF;
  margin-bottom: 24rpx;
}

.exp-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 8rpx;
}

.exp-group {
  font-size: 28rpx;
  color: #5A8F7B;
}

.metrics-container {
  padding: 0 32rpx;
}

.metric-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.metric-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
}

.metric-required {
  color: #C75B5B;
  margin-left: 4rpx;
}

/* 数字输入 */
.number-input {
  margin-top: 24rpx;
}

.number-display {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: 16rpx;
}

.number-value {
  font-size: 72rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.number-unit {
  font-size: 32rpx;
  color: #666666;
  margin-left: 8rpx;
}

.number-controls {
  display: flex;
  justify-content: center;
  gap: 48rpx;
}

.control-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  background-color: #F0F0F0;
  color: #1A1A1A;
  font-size: 32rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
}

/* 滑块输入 */
.slider-input {
  margin-top: 24rpx;
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 8rpx;
}

.slider-value {
  font-size: 40rpx;
  font-weight: 700;
  color: #5A8F7B;
}

/* 是/否输入 */
.yesno-input {
  display: flex;
  gap: 24rpx;
  margin-top: 24rpx;
}

.yesno-btn {
  flex: 1;
  height: 96rpx;
  background-color: #F0F0F0;
  color: #666666;
  font-size: 32rpx;
  border-radius: 12rpx;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.yesno-btn.active {
  background-color: #5A8F7B;
  color: #FFFFFF;
}

/* 文本输入 */
.text-input {
  margin-top: 24rpx;
}

.text-area {
  width: 100%;
  min-height: 160rpx;
  background-color: #F7F5F2;
  border-radius: 12rpx;
  padding: 24rpx;
  font-size: 28rpx;
  color: #1A1A1A;
  box-sizing: border-box;
}

.text-count {
  font-size: 22rpx;
  color: #999999;
  text-align: right;
  display: block;
  margin-top: 8rpx;
}

/* 拍照 */
.photo-input {
  margin-top: 24rpx;
}

.photo-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.photo-item {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.photo-preview {
  width: 100%;
  height: 100%;
}

.photo-delete {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 40rpx;
  height: 40rpx;
  background-color: rgba(0, 0, 0, 0.5);
  color: #FFFFFF;
  border-radius: 50%;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.photo-add {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  border: 2rpx dashed #CCCCCC;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #F7F5F2;
}

.photo-add-icon {
  font-size: 48rpx;
  margin-bottom: 8rpx;
}

.photo-add-text {
  font-size: 24rpx;
  color: #999999;
}

/* 备注 */
.note-section {
  padding: 0 32rpx;
  margin-top: 24rpx;
}

.section-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #1A1A1A;
  display: block;
  margin-bottom: 16rpx;
}

.note-area {
  width: 100%;
  min-height: 200rpx;
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  font-size: 28rpx;
  color: #1A1A1A;
  box-sizing: border-box;
}

/* 底部按钮 */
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
  transition: transform 300ms ease-in, opacity 300ms ease-in;
}

.submit-btn.btn-disabled {
  background-color: #CCCCCC;
  color: #FFFFFF;
}

/* 按钮缩小动画 */
.submit-btn.btn-shrink {
  transform: scale(0.8);
  opacity: 0;
}

/* ==================== 完成动画 ==================== */

/* 动画遮罩层 */
.completion-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(247, 245, 242, 0.95);
  z-index: 999;
  animation: overlayFadeIn 300ms ease-out forwards;
}

.completion-overlay.fade-out {
  animation: overlayFadeOut 500ms ease-in forwards;
}

/* ✅ 图标容器 */
.checkmark-wrapper {
  animation: checkmarkPop 500ms cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
}

.checkmark-icon {
  font-size: 120rpx;
  display: block;
}

/* 完成文字容器 */
.completion-text-wrapper {
  margin-top: 32rpx;
  animation: textSlideUp 800ms ease-out forwards;
}

.completion-text {
  font-size: 40rpx;
  font-weight: 600;
  color: #5A8F7B;
}

/* 页面震动 */
.page-shake {
  animation: pageShake 400ms ease-in-out;
}

/* ===== 关键帧动画 ===== */

/* 遮罩淡入 */
@keyframes overlayFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 遮罩淡出 */
@keyframes overlayFadeOut {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}

/* ✅ 弹出动画：scale 0→1.2→1，带 bounce 效果 */
@keyframes checkmarkPop {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  60% {
    transform: scale(1.2);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 文字淡入上滑 */
@keyframes textSlideUp {
  0% {
    transform: translateY(30rpx);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

/* 页面震动：左右晃动 3px，2 次 */
@keyframes pageShake {
  0%, 100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-6rpx);
  }
  40% {
    transform: translateX(6rpx);
  }
  60% {
    transform: translateX(-6rpx);
  }
  80% {
    transform: translateX(6rpx);
  }
}
</style>
