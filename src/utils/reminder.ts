// ====================
// 微信订阅消息提醒管理
// ====================

import { experimentStorage, settingsStorage } from './storage'

// 订阅消息模板 ID（需要在微信公众平台申请）
const TEMPLATES = {
  DAILY_REMINDER: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', // 每日记录提醒
  MID_PROGRESS: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',   // 中期反馈
  COMPLETED: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',        // 实验完成
}

/**
 * 申请订阅消息权限
 * 在创建实验时调用
 */
export function requestSubscribeMessage(): Promise<boolean> {
  return new Promise((resolve) => {
    uni.requestSubscribeMessage({
      tmplIds: [TEMPLATES.DAILY_REMINDER, TEMPLATES.MID_PROGRESS, TEMPLATES.COMPLETED],
      success: (res: any) => {
        // 检查用户是否同意了订阅
        const accepted = res[TEMPLATES.DAILY_REMINDER] === 'accept'
        resolve(accepted)
      },
      fail: () => {
        resolve(false)
      },
    })
  })
}

/**
 * 发送每日记录提醒
 */
export function sendDailyReminder(experiment: any): Promise<boolean> {
  return new Promise((resolve) => {
    // 微信小程序服务端发送订阅消息需要后端支持
    // 这里提供客户端模拟实现，实际项目中需要调用云函数或后端接口
    
    const settings = settingsStorage.get()
    const reminderTime = settings.reminderTime || '21:00'
    
    // 检查当前时间是否接近提醒时间
    const now = new Date()
    const [hour, minute] = reminderTime.split(':').map(Number)
    const reminderDate = new Date()
    reminderDate.setHours(hour, minute, 0, 0)
    
    // 如果当前时间在提醒时间前后 5 分钟内，发送提醒
    const diff = Math.abs(now.getTime() - reminderDate.getTime())
    if (diff > 5 * 60 * 1000) {
      resolve(false)
      return
    }
    
    // 实际项目中，这里应该调用云函数发送订阅消息
    // 由于纯本地存储，这里仅做演示
    console.log(`[Reminder] 实验「${experiment.name}」今日记录提醒`)
    resolve(true)
  })
}

/**
 * 检查并发送提醒
 * 在首页 onShow 时调用
 */
export async function checkAndSendReminders(): Promise<void> {
  const experiments = experimentStorage.getAll()
  const activeExperiments = experiments.filter((e) => e.status === 'active')
  
  for (const exp of activeExperiments) {
    // 检查今日是否已记录
    const today = new Date().toISOString().split('T')[0]
    const records = uni.getStorageSync('ll:records') || {}
    const expRecords = records[exp.id] || []
    const todayRecord = expRecords.find((r: any) => r.date === today)
    
    if (!todayRecord) {
      // 今日未记录，发送提醒
      await sendDailyReminder(exp)
    }
  }
}

/**
 * 设置提醒时间
 */
export function setReminderTime(time: string): void {
  settingsStorage.save({ reminderTime: time })
}

/**
 * 获取提醒时间
 */
export function getReminderTime(): string {
  const settings = settingsStorage.get()
  return settings.reminderTime || '21:00'
}

/**
 * 小程序启动时检查提醒
 * 在 App.vue onLaunch 中调用
 */
export function initReminderSystem(): void {
  // 设置定时检查（每 5 分钟检查一次）
  setInterval(() => {
    checkAndSendReminders()
  }, 5 * 60 * 1000)
  
  // 立即检查一次
  checkAndSendReminders()
}
