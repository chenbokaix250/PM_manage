import { Task, TaskStatus } from './types'

export interface ParseResult {
  tasks: Partial<Task>[]
  method: 'json' | 'csv' | 'markdown'
}

export function parseJSON(content: string): Partial<Task>[] {
  try {
    const data = JSON.parse(content)
    if (Array.isArray(data)) return data
    if (data.tasks) return data.tasks
    return []
  } catch {
    return []
  }
}

export function parseCSV(content: string): Partial<Task>[] {
  const lines = content.trim().split('\n')
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map(h => h.trim())
  const tasks: Partial<Task>[] = []

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim())
    const task: Partial<Task> = {}
    headers.forEach((header, idx) => {
      const key = header.toLowerCase()
      if (key === 'title') task.title = values[idx]
      if (key === 'assignee') task.assignee = values[idx]
      if (key === 'duedate' || key === 'due_date') task.dueDate = values[idx]
      if (key === 'priority') task.priority = values[idx] as any
      if (key === 'status') task.status = values[idx] as any
    })
    if (task.title) tasks.push(task)
  }

  return tasks
}

export function parseMarkdown(content: string): Partial<Task>[] {
  const tasks: Partial<Task>[] = []
  const lines = content.trim().split('\n')

  for (const line of lines) {
    if (line.startsWith('- [ ]') || line.startsWith('- [x]') || line.startsWith('- ')) {
      const text = line.replace(/^-\s*\[[\sx]\]\s*/, '').trim()
      const title = text.split('|')[0].trim()
      if (title) {
        tasks.push({ title })
      }
    }
  }

  return tasks
}

export function detectFormat(content: string): 'json' | 'csv' | 'markdown' {
  const trimmed = content.trim()
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) return 'json'
  if (trimmed.includes(',') && trimmed.includes('\n')) return 'csv'
  return 'markdown'
}

export function importData(content: string): ParseResult {
  const format = detectFormat(content)

  let tasks: Partial<Task>[]
  if (format === 'json') {
    tasks = parseJSON(content)
  } else if (format === 'csv') {
    tasks = parseCSV(content)
  } else {
    tasks = parseMarkdown(content)
  }

  return { tasks, method: format }
}