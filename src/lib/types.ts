export type Priority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'not_started' | 'in_progress' | 'blocked' | 'completed' | 'needs_review'
export type ProjectDifficulty = 'simple' | 'normal' | 'complex' | 'very_complex'
export type ProjectComplexity = 'low' | 'medium' | 'high'

export interface Project {
  id: string
  name: string
  description: string
  difficulty: ProjectDifficulty
  complexity: ProjectComplexity
  managerId: string
  createdAt: string
  updatedAt: string
}

export interface Team {
  id: string
  name: string
  leader: string
  description: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  assignee: string
  dueDate: string
  priority: Priority
  status: TaskStatus
  createdAt: string
  updatedAt: string
  projectId?: string
  teamId?: string
  estimatedHours?: number
  actualHours?: number
  difficulty?: ProjectDifficulty
}

export const STATUS_CONFIG: Record<TaskStatus, { title: string; color: string }> = {
  not_started: { title: '未开始', color: '#b0aea5' },
  in_progress: { title: '进行中', color: '#6a9bcc' },
  blocked: { title: '阻塞中', color: '#d97757' },
  completed: { title: '已完成', color: '#788c5d' },
  needs_review: { title: '待审核', color: '#f59e0b' },
}

export const PRIORITY_CONFIG: Record<Priority, { title: string; color: string }> = {
  low: { title: '低', color: '#b0aea5' },
  medium: { title: '中', color: '#788c5d' },
  high: { title: '高', color: '#6a9bcc' },
  urgent: { title: '紧急', color: '#d97757' },
}

export const DIFFICULTY_CONFIG: Record<ProjectDifficulty, { title: string; color: string }> = {
  simple: { title: '简单', color: '#788c5d' },
  normal: { title: '一般', color: '#6a9bcc' },
  complex: { title: '复杂', color: '#f59e0b' },
  very_complex: { title: '很复杂', color: '#d97757' },
}

export const COLUMNS: TaskStatus[] = ['not_started', 'in_progress', 'blocked', 'completed', 'needs_review']

// 6个项目
export const DEFAULT_PROJECTS: Project[] = [
  { id: 'p1', name: '用户中心', description: '用户认证、权限管理、个人信息、第三方登录集成', difficulty: 'complex', complexity: 'high', managerId: '1', createdAt: '2026-01-01', updatedAt: '2026-01-01' },
  { id: 'p2', name: '订单系统', description: '订单管理、支付对接、物流跟踪、售后处理', difficulty: 'very_complex', complexity: 'high', managerId: '2', createdAt: '2026-01-15', updatedAt: '2026-01-15' },
  { id: 'p3', name: '数据分析平台', description: '数据采集、清洗、分析、可视化大屏、报表', difficulty: 'very_complex', complexity: 'high', managerId: '1', createdAt: '2026-02-01', updatedAt: '2026-02-01' },
  { id: 'p4', name: '运维监控平台', description: '服务器监控、日志采集、告警系统、K8s部署', difficulty: 'complex', complexity: 'medium', managerId: '3', createdAt: '2026-02-15', updatedAt: '2026-02-15' },
  { id: 'p5', name: '移动端App', description: 'iOS/Android双平台App开发、推送、性能优化', difficulty: 'very_complex', complexity: 'high', managerId: '2', createdAt: '2026-03-01', updatedAt: '2026-03-01' },
  { id: 'p6', name: '搜索推荐系统', description: '搜索引擎优化、智能推荐、搜索分析、SEO', difficulty: 'complex', complexity: 'medium', managerId: '1', createdAt: '2026-03-15', updatedAt: '2026-03-15' },
]

// 4个团队，20人
export const DEFAULT_TEAMS: Team[] = [
  { id: 't1', name: '前端一组', leader: '李思琪', description: '负责前端页面开发，技术栈Vue/React，专注用户端产品', createdAt: '2026-01-01', updatedAt: '2026-01-01' },
  { id: 't2', name: '后端一组', leader: '张明远', description: '负责后端接口开发，技术栈Node/Python，核心业务开发', createdAt: '2026-01-01', updatedAt: '2026-01-01' },
  { id: 't3', name: '运维组', leader: '冯小刚', description: '负责运维和监控，K8s/Docker专家，稳定性保障', createdAt: '2026-01-01', updatedAt: '2026-01-01' },
  { id: 't4', name: '移动端组', leader: '杨丽华', description: '负责iOS/Android开发，移动端产品交付', createdAt: '2026-01-01', updatedAt: '2026-01-01' },
]

// 20人成员名单
export const TEAM_MEMBERS = {
  t1: ['李思琪', '张明远', '郑美玲', '刘洋', '陈婷婷'], // 前端一组5人
  t2: ['王建国', '周海涛', '吴晓东', '孙浩然', '赵文博'], // 后端一组5人
  t3: ['冯小刚', '陈志强', '许伟', '马超', '林俊杰'], // 运维组5人
  t4: ['杨丽华', '杨帆', '赵敏', '刘鹏', '黄磊'], // 移动端组5人
}