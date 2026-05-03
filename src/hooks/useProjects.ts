'use client'

import { useState, useEffect, useCallback } from 'react'
import { Project } from '@/lib/types'
import { generateId } from '@/lib/utils'

const PROJECT_STORAGE_KEY = 'pm_tool_projects'

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(PROJECT_STORAGE_KEY)
    if (stored) {
      try {
        setProjects(JSON.parse(stored))
      } catch {
        setProjects([])
      }
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projects))
    }
  }, [projects, isLoaded])

  const addProject = useCallback((data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProject: Project = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setProjects(prev => [...prev, newProject])
    return newProject
  }, [])

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjects(prev =>
      prev.map(p =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      )
    )
  }, [])

  const deleteProject = useCallback((id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id))
  }, [])

  return { projects, isLoaded, addProject, updateProject, deleteProject }
}