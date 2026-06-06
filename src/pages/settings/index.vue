<template>
  <view class="settings-page">
    <view class="nav-bar">
      <text class="nav-title">设置</text>
    </view>

    <view class="content">
      <!-- 提醒设置 -->
      <view class="settings-group">
        <text class="group-title">提醒</text>
        <view class="setting-item">
          <text class="item-label">每日提醒时间</text>
          <picker mode="time" :value="reminderTime" @change="onTimeChange">
            <view class="item-value">
              <text>{{ reminderTime }}</text>
              <text class="arrow">›</text>
            </view>
          </picker>
        </view>
      </view>

      <!-- 数据管理 -->
      <view class="settings-group">
        <text class="group-title">数据</text>
        <view class="setting-item" @click="exportData">
          <text class="item-label">导出数据</text>
          <text class="arrow">›</text>
        </view>
        <view class="setting-item" @click="importData">
          <text class="item-label">导入数据</text>
          <text class="arrow">›</text>
        </view>
        <view class="setting-item danger" @click="clearAllData">
          <text class="item-label">清除所有数据</text>
          <text class="arrow">›</text>
        </view>
      </view>

      <!-- 关于 -->
      <view class="settings-group">
        <text class="group-title">关于</text>
        <view class="setting-item">
          <text class="item-label">版本</text>
          <text class="item-value">1.0.0</text>
        </view>
        <view class="setting-item">
          <text class="item-label">隐私说明</text>
          <text class="item-value">所有数据仅存储在本地</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { settingsStorage, storage } from '@/utils/storage'
import { exportDataToFile, importDataFromFile } from '@/utils/export'

const reminderTime = ref('21:00')

onMounted(() => {
  const settings = settingsStorage.get()
  reminderTime.value = settings.reminderTime
})

function onTimeChange(e: any) {
  reminderTime.value = e.detail.value
  settingsStorage.save({ reminderTime: reminderTime.value })
  uni.showToast({ title: '提醒时间已更新', icon: 'none' })
}

async function exportData() {
  try {
    await exportDataToFile()
    uni.showToast({ title: '数据已导出', icon: 'success' })
  } catch (err: any) {
    uni.showToast({ title: '导出失败', icon: 'none' })
    console.error('Export error:', err)
  }
}

async function importData() {
  try {
    const result = await importDataFromFile()
    uni.showToast({ title: result, icon: 'success' })
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/home/index' })
    }, 1500)
  } catch (err: any) {
    uni.showToast({ title: err.message || '导入失败', icon: 'none' })
  }
}

function clearAllData() {
  uni.showModal({
    title: '确认清除',
    content: '此操作将删除所有实验和记录，不可恢复！',
    confirmColor: '#C75B5B',
    success: (res) => {
      if (res.confirm) {
        storage.clear()
        uni.showToast({ title: '数据已清除', icon: 'success' })
        setTimeout(() => {
          uni.reLaunch({ url: '/pages/home/index' })
        }, 1500)
      }
    },
  })
}
</script>

<style lang="scss" scoped>
.settings-page {
  min-height: 100vh;
  background-color: #F7F5F2;
}

.nav-bar {
  padding: 24rpx 32rpx;
  padding-top: calc(24rpx + env(safe-area-inset-top));
  background-color: #FFFFFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.content {
  padding: 32rpx;
}

.settings-group {
  margin-bottom: 32rpx;
}

.group-title {
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 12rpx;
  display: block;
  padding-left: 16rpx;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 32rpx;
  background-color: #FFFFFF;
  border-bottom: 1rpx solid #F7F5F2;
}

.setting-item:first-child {
  border-radius: 16rpx 16rpx 0 0;
}

.setting-item:last-child {
  border-radius: 0 0 16rpx 16rpx;
  border-bottom: none;
}

.item-label {
  font-size: 30rpx;
  color: #1A1A1A;
}

.item-value {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 28rpx;
  color: #999999;
}

.arrow {
  color: #CCCCCC;
  font-size: 32rpx;
}

.setting-item.danger .item-label {
  color: #C75B5B;
}
</style>
