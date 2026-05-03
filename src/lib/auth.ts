export type UserRole = 'admin' | 'manager' | 'user'

export interface User {
  id: string
  username: string
  name: string
  role: UserRole
  avatar?: string
  email?: string
  createdAt: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

export interface LoginCredentials {
  username: string
  password: string
}

export const USERS: User[] = [
  {
    id: '1',
    username: 'admin',
    name: '系统管理员',
    role: 'admin',
    email: 'admin@example.com',
    createdAt: '2026-01-01',
  },
  {
    id: '2',
    username: 'manager',
    name: '项目经理',
    role: 'manager',
    email: 'manager@example.com',
    createdAt: '2026-01-15',
  },
  {
    id: '3',
    username: 'user',
    name: '普通用户',
    role: 'user',
    email: 'user@example.com',
    createdAt: '2026-02-01',
  },
]

export const DEFAULT_PASSWORD = '123456'

export function authenticate(username: string, password: string): User | null {
  const user = USERS.find(u => u.username === username)
  if (user && password === DEFAULT_PASSWORD) {
    return user
  }
  return null
}

export function hasPermission(user: User | null, requiredRole: UserRole): boolean {
  if (!user) return false
  const roleHierarchy: Record<UserRole, number> = {
    admin: 3,
    manager: 2,
    user: 1,
  }
  return roleHierarchy[user.role] >= roleHierarchy[requiredRole]
}