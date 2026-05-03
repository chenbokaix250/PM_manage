import { Task, TaskStatus, Priority } from './types'

export interface AssigneeStats {
  name: string
  total: number
  completed: number
  blocked: number
  overdueTasks: number
}

export interface OverallStats {
  totalTasks: number
  overallCompletionRate: number
  overallBlockedRate: number
  overallOverdueRate: number
}

export function calculateAssigneeStats(tasks: Task[]): AssigneeStats[] {
  const assigneeMap = new Map<string, AssigneeStats>()

  tasks.forEach(task => {
    if (!assigneeMap.has(task.assignee)) {
      assigneeMap.set(task.assignee, {
        name: task.assignee,
        total: 0,
        completed: 0,
        blocked: 0,
        overdueTasks: 0,
      })
    }
    const stats = assigneeMap.get(task.assignee)!
    stats.total++
    if (task.status === 'completed') stats.completed++
    if (task.status === 'blocked') stats.blocked++
    if (task.dueDate) {
      const due = new Date(task.dueDate)
      const now = new Date()
      if (due < now && task.status !== 'completed') stats.overdueTasks++
    }
  })

  return Array.from(assigneeMap.values())
}

export function calculateOverallStats(tasks: Task[]): OverallStats {
  const total = tasks.length
  if (total === 0) return { totalTasks: 0, overallCompletionRate: 0, overallBlockedRate: 0, overallOverdueRate: 0 }

  const completed = tasks.filter(t => t.status === 'completed').length
  const blocked = tasks.filter(t => t.status === 'blocked').length
  const now = new Date()
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed').length

  return {
    totalTasks: total,
    overallCompletionRate: Math.round((completed / total) * 100),
    overallBlockedRate: Math.round((blocked / total) * 100),
    overallOverdueRate: Math.round((overdue / total) * 100),
  }
}

export function getStatusDistribution(tasks: Task[]): { name: string; value: number; color: string }[] {
  const statusCounts: Record<TaskStatus, number> = {
    not_started: 0,
    in_progress: 0,
    blocked: 0,
    completed: 0,
    needs_review: 0,
  }

  tasks.forEach(task => {
    statusCounts[task.status]++
  })

  return Object.entries(statusCounts).map(([status, count]) => ({
    name: status,
    value: count,
    color: '#3b82f6',
  }))
}

export function getPriorityDistribution(tasks: Task[]): { name: string; value: number; color: string }[] {
  const priorityCounts: Record<Priority, number> = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  }

  tasks.forEach(task => {
    priorityCounts[task.priority]++
  })

  return Object.entries(priorityCounts).map(([priority, count]) => ({
    name: priority,
    value: count,
    color: '#10b981',
  }))
}