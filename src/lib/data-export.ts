import { Task, STATUS_CONFIG, PRIORITY_CONFIG } from './types'

export function exportToJSON(tasks: Task[]): string {
  return JSON.stringify(tasks, null, 2)
}

export function exportToCSV(tasks: Task[]): string {
  const headers = ['title', 'assignee', 'dueDate', 'priority', 'status', 'description']
  const headerRow = headers.join(',')
  const dataRows = tasks.map(task =>
    headers.map(h => {
      const val = task[h as keyof Task]
      if (typeof val === 'string' && val.includes(',')) {
        return `"${val}"`
      }
      return val
    }).join(',')
  )
  return [headerRow, ...dataRows].join('\n')
}

export function exportToMarkdown(tasks: Task[]): string {
  let md = '# 任务列表\n\n'

  const byStatus = {
    not_started: tasks.filter(t => t.status === 'not_started'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    blocked: tasks.filter(t => t.status === 'blocked'),
    completed: tasks.filter(t => t.status === 'completed'),
    needs_review: tasks.filter(t => t.status === 'needs_review'),
  }

  for (const [status, statusTasks] of Object.entries(byStatus)) {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]
    md += `## ${config.title}\n\n`
    statusTasks.forEach(task => {
      const checkbox = task.status === 'completed' ? '[x]' : '[ ]'
      const priority = PRIORITY_CONFIG[task.priority]?.title || task.priority
      md += `- [${checkbox}] **${task.title}** | ${task.assignee} | ${priority} | ${task.dueDate || '无'}\n`
    })
    md += '\n'
  }

  return md
}