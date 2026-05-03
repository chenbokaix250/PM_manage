import { Project, DIFFICULTY_CONFIG } from './types'
import { generateId } from './utils'

export function createProject(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project {
  return {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export function validateProject(data: Partial<Project>): string[] {
  const errors: string[] = []
  if (!data.name?.trim()) errors.push('项目名称不能为空')
  if (!data.description?.trim()) errors.push('项目描述不能为空')
  return errors
}