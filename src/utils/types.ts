// ====================
// 类型定义
// ====================

export type MetricType = 'number' | 'slider' | 'yes_no' | 'text' | 'photo'

export interface MetricDefinition {
  id: string
  name: string
  type: MetricType
  unit?: string
  required: boolean
  description?: string
  step?: number
  min?: number
  max?: number
  labels?: [string, string]
}

export interface ExperimentGroup {
  label: string
  color: string
}

export interface Template {
  id: string
  name: string
  category: string
  description: string
  duration: number
  mode: 'ab_alternate' | 'before_after' | 'continuous'
  metrics: MetricDefinition[]
  groups: ExperimentGroup[]
}

export interface Experiment {
  id: string
  templateId: string
  name: string
  status: 'active' | 'completed' | 'terminated'
  startDate: string
  endDate: string
  duration: number
  mode: 'ab_alternate' | 'before_after' | 'continuous'
  metrics: MetricDefinition[]
  groups: ExperimentGroup[]
  reminderTime?: string
  createdAt: string
}

export interface MetricValue {
  metricId: string
  value: number | string | boolean | string[]
}

export interface DailyRecord {
  id: string
  experimentId: string
  date: string
  dayNumber: number
  groupIndex: number
  values: MetricValue[]
  note?: string
  photos?: string[]
  createdAt: string
  updatedAt: string
}

export interface Report {
  id: string
  experimentId: string
  conclusion: string
  metricComparisons: MetricComparison[]
  trendData: TrendPoint[]
  unexpectedFindings: string[]
  confidenceLevel: 'A' | 'B' | 'C' | 'D'
  generatedAt: string
}

export interface MetricComparison {
  metricId: string
  metricName: string
  groupA: { mean: number; count: number }
  groupB: { mean: number; count: number }
  difference: number
  percentChange: number
}

export interface TrendPoint {
  date: string
  dayNumber: number
  groupIndex: number
  values: Record<string, number>
}

export interface AppSettings {
  reminderTime: string
  onboardingCompleted: boolean
  dataVersion: number
}
