// ====================
// 本地存储封装层
// ====================

const PREFIX = 'll:'

const KEYS = {
  EXPERIMENTS: `${PREFIX}experiments`,
  RECORDS: `${PREFIX}records`,
  TEMPLATES: `${PREFIX}templates`,
  SETTINGS: `${PREFIX}settings`,
  REPORTS: `${PREFIX}reports`,
  META: `${PREFIX}meta`,
} as const

// 通用 CRUD
export const storage = {
  get<T>(key: string): T | null {
    try {
      const data = uni.getStorageSync(key)
      return data ? (JSON.parse(data) as T) : null
    } catch {
      return null
    }
  },

  set(key: string, value: unknown): boolean {
    try {
      uni.setStorageSync(key, JSON.stringify(value))
      return true
    } catch (e) {
      console.error('Storage set error:', e)
      return false
    }
  },

  remove(key: string): void {
    try {
      uni.removeStorageSync(key)
    } catch (e) {
      console.error('Storage remove error:', e)
    }
  },

  clear(): void {
    try {
      uni.clearStorageSync()
    } catch (e) {
      console.error('Storage clear error:', e)
    }
  },
}

// 实验管理
export const experimentStorage = {
  getAll() {
    return storage.get<any[]>(KEYS.EXPERIMENTS) || []
  },

  getById(id: string) {
    const list = this.getAll()
    return list.find((item) => item.id === id) || null
  },

  save(experiment: any) {
    const list = this.getAll()
    const index = list.findIndex((item) => item.id === experiment.id)
    if (index >= 0) {
      list[index] = { ...list[index], ...experiment, updatedAt: Date.now() }
    } else {
      list.unshift({ ...experiment, createdAt: Date.now(), updatedAt: Date.now() })
    }
    return storage.set(KEYS.EXPERIMENTS, list)
  },

  delete(id: string) {
    const list = this.getAll().filter((item) => item.id !== id)
    return storage.set(KEYS.EXPERIMENTS, list)
  },
}

// 记录管理
export const recordStorage = {
  getAll() {
    return storage.get<Record<string, any[]>>(KEYS.RECORDS) || {}
  },

  getByExperiment(experimentId: string) {
    const all = this.getAll()
    return all[experimentId] || []
  },

  getByDate(experimentId: string, date: string) {
    const records = this.getByExperiment(experimentId)
    return records.find((r) => r.date === date) || null
  },

  save(record: any) {
    const all = this.getAll()
    const list = all[record.experimentId] || []
    const index = list.findIndex((r) => r.id === record.id)
    if (index >= 0) {
      list[index] = { ...list[index], ...record, updatedAt: Date.now() }
    } else {
      list.push({ ...record, createdAt: Date.now(), updatedAt: Date.now() })
    }
    all[record.experimentId] = list
    return storage.set(KEYS.RECORDS, all)
  },
}

// 设置管理
export const settingsStorage = {
  get() {
    return (
      storage.get<{
        reminderTime: string
        onboardingCompleted: boolean
        dataVersion: number
      }>(KEYS.SETTINGS) || {
        reminderTime: '21:00',
        onboardingCompleted: false,
        dataVersion: 1,
      }
    )
  },

  save(settings: any) {
    return storage.set(KEYS.SETTINGS, { ...this.get(), ...settings })
  },
}

// 模板管理
export const templateStorage = {
  getAll() {
    return storage.get<any[]>(KEYS.TEMPLATES) || getDefaultTemplates()
  },

  save(templates: any[]) {
    return storage.set(KEYS.TEMPLATES, templates)
  },
}

// 默认内置模板
function getDefaultTemplates() {
  return [
    {
      id: 'skip_dinner',
      name: '晚上不吃饭真的能瘦吗？',
      category: 'weight_loss',
      description: '用14天时间，对比吃晚饭和不吃晚饭对体重的影响',
      duration: 14,
      mode: 'ab_alternate',
      metrics: [
        { id: 'weight', name: '体重', type: 'number', unit: 'kg', required: true, step: 0.1 },
        { id: 'hunger', name: '睡前饥饿感', type: 'slider', min: 1, max: 10, labels: ['不饿', '很饿'], required: true },
        { id: 'energy', name: '第二天精力', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: false },
      ],
      groups: [
        { label: '正常吃晚饭', color: '#4A90D9' },
        { label: '不吃晚饭', color: '#E85D75' },
      ],
    },
    {
      id: 'walk_steps',
      name: '走路 8000 步有用吗？',
      category: 'exercise',
      description: '对比每天走 8000 步和不走对体重和心情的影响',
      duration: 14,
      mode: 'ab_alternate',
      metrics: [
        { id: 'weight', name: '体重', type: 'number', unit: 'kg', required: true, step: 0.1 },
        { id: 'steps', name: '步数', type: 'number', unit: '步', required: true, step: 100 },
        { id: 'mood', name: '心情', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
      ],
      groups: [
        { label: '走 8000 步', color: '#5A8F7B' },
        { label: '正常活动', color: '#D4A574' },
      ],
    },
    {
      id: 'no_sugar',
      name: '戒糖会怎样？',
      category: 'diet',
      description: '14 天戒糖挑战，观察体重、皮肤和心情变化',
      duration: 14,
      mode: 'before_after',
      metrics: [
        { id: 'weight', name: '体重', type: 'number', unit: 'kg', required: true, step: 0.1 },
        { id: 'skin', name: '皮肤状态', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
        { id: 'mood', name: '心情', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
      ],
      groups: [
        { label: '戒糖前', color: '#D4A574' },
        { label: '戒糖后', color: '#5A8F7B' },
      ],
    },
    {
      id: 'early_sleep',
      name: '早睡真的有用吗？',
      category: 'sleep',
      description: '对比 23:00 前睡和 23:00 后睡对睡眠质量和精力的影响',
      duration: 14,
      mode: 'ab_alternate',
      metrics: [
        { id: 'sleep_quality', name: '睡眠质量', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
        { id: 'energy', name: '精力', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
        { id: 'focus', name: '专注力', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: false },
      ],
      groups: [
        { label: '23:00 前睡', color: '#5A8F7B' },
        { label: '23:00 后睡', color: '#4A5568' },
      ],
    },
    {
      id: 'meditation',
      name: '冥想 10 分钟有用吗？',
      category: 'focus',
      description: '21 天冥想实验，观察专注力和焦虑感变化',
      duration: 21,
      mode: 'before_after',
      metrics: [
        { id: 'focus', name: '专注力', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
        { id: 'anxiety', name: '焦虑感', type: 'slider', min: 1, max: 10, labels: ['很焦虑', '很平静'], required: true },
        { id: 'mood', name: '心情', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: false },
      ],
      groups: [
        { label: '冥想前', color: '#D4A574' },
        { label: '冥想后', color: '#5A8F7B' },
      ],
    },
    {
      id: 'drink_water',
      name: '每天喝够 2L 水会怎样？',
      category: 'health',
      description: '14 天喝水实验，观察皮肤、精力和体重变化',
      duration: 14,
      mode: 'ab_alternate',
      metrics: [
        { id: 'skin', name: '皮肤状态', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
        { id: 'energy', name: '精力', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
        { id: 'weight', name: '体重', type: 'number', unit: 'kg', required: false, step: 0.1 },
      ],
      groups: [
        { label: '喝够 2L', color: '#5A8F7B' },
        { label: '正常喝水', color: '#D4A574' },
      ],
    },
    {
      id: 'breakfast',
      name: '吃早餐 vs 不吃早餐',
      category: 'diet',
      description: '对比吃早餐和不吃早餐对精力和专注力的影响',
      duration: 14,
      mode: 'ab_alternate',
      metrics: [
        { id: 'energy', name: '精力', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
        { id: 'weight', name: '体重', type: 'number', unit: 'kg', required: true, step: 0.1 },
        { id: 'focus', name: '上午专注力', type: 'slider', min: 1, max: 10, labels: ['很差', '很好'], required: true },
      ],
      groups: [
        { label: '吃早餐', color: '#5A8F7B' },
        { label: '不吃早餐', color: '#D4A574' },
      ],
    },
    {
      id: 'custom',
      name: '自定义实验',
      category: 'custom',
      description: '创建你自己的实验',
      duration: 14,
      mode: 'continuous',
      metrics: [],
      groups: [{ label: '记录组', color: '#5A8F7B' }],
    },
  ]
}
