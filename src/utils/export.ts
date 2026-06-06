// ====================
// 数据导出/导入工具（文件版）
// ====================

import { storage } from './storage'

/**
 * 导出数据为 JSON 文件
 * 使用微信小程序文件系统保存到本地，然后通过微信分享
 */
export function exportDataToFile(): Promise<string> {
  return new Promise((resolve, reject) => {
    const data = {
      version: 1,
      exportDate: new Date().toISOString(),
      experiments: storage.get('ll:experiments') || [],
      records: storage.get('ll:records') || {},
      settings: storage.get('ll:settings') || {},
    }

    const jsonStr = JSON.stringify(data, null, 2)
    const fileName = `life-lab-backup-${Date.now()}.json`
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`

    // 写入文件系统
    wx.getFileSystemManager().writeFile({
      filePath,
      data: jsonStr,
      encoding: 'utf8',
      success: () => {
        // 打开文件分享
        wx.shareFileMessage({
          filePath,
          fileName: `LifeLab备份_${new Date().toLocaleDateString()}.json`,
          success: () => resolve('数据已导出'),
          fail: (err: any) => reject(err),
        })
      },
      fail: (err: any) => reject(err),
    })
  })
}

/**
 * 从文件导入数据
 */
export function importDataFromFile(): Promise<string> {
  return new Promise((resolve, reject) => {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['json'],
      success: (res: any) => {
        const filePath = res.tempFiles[0].path

        wx.getFileSystemManager().readFile({
          filePath,
          encoding: 'utf8',
          success: (readRes: any) => {
            try {
              const data = JSON.parse(readRes.data)

              // 校验数据格式
              if (!data.experiments || !Array.isArray(data.experiments)) {
                reject(new Error('数据格式错误：缺少 experiments'))
                return
              }

              // 合并或覆盖数据
              uni.showModal({
                title: '导入数据',
                content: `找到 ${data.experiments.length} 个实验，是否覆盖现有数据？`,
                confirmText: '覆盖',
                cancelText: '合并',
                success: (modalRes: any) => {
                  if (modalRes.confirm) {
                    // 覆盖
                    storage.set('ll:experiments', data.experiments)
                    if (data.records) storage.set('ll:records', data.records)
                    if (data.settings) storage.set('ll:settings', data.settings)
                    resolve('数据已覆盖')
                  } else {
                    // 合并
                    const existingExperiments = storage.get('ll:experiments') || []
                    const mergedExperiments = [...existingExperiments, ...data.experiments]
                    storage.set('ll:experiments', mergedExperiments)

                    if (data.records) {
                      const existingRecords = storage.get('ll:records') || {}
                      const mergedRecords = { ...existingRecords, ...data.records }
                      storage.set('ll:records', mergedRecords)
                    }

                    resolve('数据已合并')
                  }
                },
              })
            } catch (e) {
              reject(new Error('JSON 解析失败'))
            }
          },
          fail: (err: any) => reject(err),
        })
      },
      fail: (err: any) => reject(err),
    })
  })
}

/**
 * 导出为 CSV 格式（实验报告用）
 */
export function exportExperimentToCSV(experimentId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const experiments = storage.get('ll:experiments') || []
    const experiment = experiments.find((e: any) => e.id === experimentId)
    if (!experiment) {
      reject(new Error('实验不存在'))
      return
    }

    const records = storage.get('ll:records') || {}
    const expRecords = records[experimentId] || []

    // 构建 CSV
    const headers = ['日期', 'Day', '分组', ...experiment.metrics.map((m: any) => m.name), '备注']
    const rows = expRecords.map((r: any) => {
      const groupLabel = experiment.groups[r.groupIndex]?.label || '未知'
      const values = experiment.metrics.map((m: any) => {
        const v = r.values.find((val: any) => val.metricId === m.id)
        return v ? v.value : ''
      })
      return [r.date, r.dayNumber, groupLabel, ...values, r.note || '']
    })

    const csvContent = [headers.join(','), ...rows.map((r: any) => r.join(','))].join('\n')
    const fileName = `life-lab-${experiment.name}-${Date.now()}.csv`
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`

    wx.getFileSystemManager().writeFile({
      filePath,
      data: csvContent,
      encoding: 'utf8',
      success: () => {
        wx.shareFileMessage({
          filePath,
          fileName: `${experiment.name}_数据.csv`,
          success: () => resolve('CSV 已导出'),
          fail: (err: any) => reject(err),
        })
      },
      fail: (err: any) => reject(err),
    })
  })
}
