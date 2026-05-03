'use client'

import { useState, useEffect, useCallback } from 'react'
import { Task } from '@/lib/types'
import { generateId } from '@/lib/utils'

const STORAGE_KEY = 'kanban_tasks'

const DEFAULT_TASKS: Task[] = [
  {
    id: generateId(),
    title: '完成登录模块开发',
    description: '实现用户名密码登录，第三方登录接入',
    assignee: '张三',
    dueDate: '2026-05-10',
    priority: 'high',
    status: 'in_progress',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: generateId(),
    title: '设计数据库架构',
    description: '完成用户表、权限表设计',
    assignee: '李四',
    dueDate: '2026-05-05',
    priority: 'urgent',
    status: 'blocked',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: generateId(),
    title: '编写API文档',
    description: '整理所有REST API接口文档',
    assignee: '王五',
    dueDate: '2026-05-08',
    priority: 'medium',
    status: 'not_started',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setTasks(parsed)
      } catch {
        setTasks(DEFAULT_TASKS)
      }
    } else {
      setTasks(DEFAULT_TASKS)
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    }
  }, [tasks, isLoaded])

  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...task,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setTasks(prev => [...prev, newTask])
    return newTask
  }, [])

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      )
    )
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }, [])

  const importTasks = useCallback((newTasks: Partial<Task>[]) => {
    const tasks: Task[] = newTasks.map(t => ({
      id: generateId(),
      title: t.title || '未命名任务',
      description: t.description || '',
      assignee: t.assignee || '未分配',
      dueDate: t.dueDate || '',
      priority: t.priority || 'medium',
      status: t.status || 'not_started',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))
    setTasks(prev => [...prev, ...tasks])
  }, [])

  return {
    tasks,
    isLoaded,
    addTask,
    updateTask,
    deleteTask,
    importTasks,
  }
}