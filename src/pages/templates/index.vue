<template>
  <view class="templates-page">
    <view class="nav-bar">
      <text class="back-btn" @click="goBack">←</text>
      <text class="nav-title">选择实验</text>
      <view class="nav-placeholder"></view>
    </view>

    <!-- 分类 Tab -->
    <scroll-view class="category-tabs" scroll-x>
      <view
        class="category-tab"
        v-for="cat in categories"
        :key="cat.id"
        :class="{ active: currentCategory === cat.id }"
        @click="currentCategory = cat.id"
      >
        <text>{{ cat.icon }} {{ cat.name }}</text>
      </view>
    </scroll-view>

    <!-- 模板列表 -->
    <view class="template-list">
      <view
        class="template-card"
        v-for="t in filteredTemplates"
        :key="t.id"
        @click="selectTemplate(t)"
      >
        <view class="template-header">
          <text class="template-name">{{ t.name }}</text>
          <text class="template-duration">{{ t.duration }}天</text>
        </view>
        <text class="template-desc">{{ t.description }}</text>
        <view class="template-metrics">
          <text class="metric-tag" v-for="m in t.metrics.slice(0, 3)" :key="m.id">
            {{ m.name }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { templateStorage } from '@/utils/storage'

const categories = [
  { id: 'all', name: '全部', icon: '🔥' },
  { id: 'weight_loss', name: '减肥', icon: '🏃' },
  { id: 'exercise', name: '运动', icon: '💪' },
  { id: 'diet', name: '饮食', icon: '🍎' },
  { id: 'sleep', name: '睡眠', icon: '😴' },
  { id: 'focus', name: '专注', icon: '🧠' },
  { id: 'health', name: '健康', icon: '❤️' },
]

const currentCategory = ref('all')
const templates = ref(templateStorage.getAll())

const filteredTemplates = computed(() => {
  if (currentCategory.value === 'all') return templates.value
  return templates.value.filter((t) => t.category === currentCategory.value)
})

function selectTemplate(template: any) {
  uni.navigateTo({
    url: `/pages/experiment/create?templateId=${template.id}`,
  })
}

function goBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.templates-page {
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

.category-tabs {
  white-space: nowrap;
  padding: 24rpx 32rpx;
  background-color: #FFFFFF;
}

.category-tab {
  display: inline-block;
  padding: 12rpx 28rpx;
  background-color: #F0F0F0;
  border-radius: 32rpx;
  margin-right: 16rpx;
  font-size: 26rpx;
  color: #666666;
}

.category-tab.active {
  background-color: #5A8F7B;
  color: #FFFFFF;
}

.template-list {
  padding: 24rpx 32rpx;
}

.template-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.template-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #1A1A1A;
  flex: 1;
}

.template-duration {
  font-size: 24rpx;
  color: #5A8F7B;
  background-color: #E8F5E9;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
}

.template-desc {
  font-size: 26rpx;
  color: #666666;
  margin-bottom: 16rpx;
  display: block;
}

.template-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.metric-tag {
  font-size: 22rpx;
  color: #999999;
  background-color: #F7F5F2;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
}
</style>
