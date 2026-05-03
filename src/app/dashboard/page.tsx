'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Layout, Menu, Dropdown, Avatar, Space, Typography, Spin, Button, Modal } from 'antd'

const { Text } = Typography
import {
  ProjectOutlined,
  TeamOutlined,
  LogoutOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BarChartOutlined,
  PlusOutlined,
  ImportOutlined,
  ExportOutlined,
  RobotOutlined,
  DeleteOutlined,
  SaveOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { Task, DEFAULT_PROJECTS, DEFAULT_TEAMS, Project, Team } from '@/lib/types'
import { RankingStats } from '@/components/RankingStats'
import { AIReporter } from '@/components/AIReporter'
import { KanbanBoard } from '@/components/KanbanBoard'
import { TaskDetailModal } from '@/components/TaskDetailModal'
import { AddTaskModal } from '@/components/AddTaskModal'
import { ProjectsPage } from '@/components/ProjectsPage'
import { TeamsPage } from '@/components/TeamsPage'
import { generateId } from '@/lib/utils'

const { Header, Sider, Content } = Layout
const { Title } = Typography

export default function DashboardPage() {
  const router = useRouter()
  const { isAuthenticated, user, logout } = useAuth()
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [currentPage, setCurrentPage] = useState('kanban')
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [tasksLoaded, setTasksLoaded] = useState(false)
  const [notification, setNotification] = useState<string | null>(null)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [projects] = useState<Project[]>(DEFAULT_PROJECTS)
  const [teams] = useState<Team[]>(DEFAULT_TEAMS)

  const loadTasks = useCallback(() => {
    const stored = localStorage.getItem('kanban_tasks')
    if (stored) {
      try {
        setTasks(JSON.parse(stored))
      } catch {
        setTasks(getDefaultTasks())
      }
    } else {
      setTasks(getDefaultTasks())
    }
    setTasksLoaded(true)
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    if (!isAuthenticated) {
      router.push('/login')
    } else {
      setLoading(false)
      loadTasks()
    }
  }, [isAuthenticated, router, loadTasks, mounted])

  useEffect(() => {
    const handler = (e: CustomEvent) => {
      setSelectedTask(e.detail as Task)
    }
    document.addEventListener('openTaskDetail', handler as EventListener)
    return () => document.removeEventListener('openTaskDetail', handler as EventListener)
  }, [])

  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks)
    localStorage.setItem('kanban_tasks', JSON.stringify(newTasks))
  }

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  const handleClearAllData = () => {
    localStorage.removeItem('kanban_tasks')
    setTasks([])
    setNotification('所有数据已清除')
    setTimeout(() => setNotification(null), 3000)
    setShowClearConfirm(false)
  }

  const userMenuItems: MenuProps['items'] = [
    ...(user?.role === 'admin' ? [
      { key: 'clear', icon: <DeleteOutlined />, label: '清除所有数据', onClick: () => setShowClearConfirm(true), danger: true },
      { type: 'divider' as const },
    ] : []),
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
  ]

  const menuItems: MenuProps['items'] = [
    { key: 'kanban', icon: <ProjectOutlined />, label: '看板视图' },
    { key: 'overview', icon: <RobotOutlined />, label: 'AI概览' },
    { key: 'ranking', icon: <BarChartOutlined />, label: '统计排名' },
    { key: 'projects', icon: <ProjectOutlined />, label: '项目列表' },
    { key: 'teams', icon: <TeamOutlined />, label: '团队管理' },
  ]

  const handleUpdateTask = useCallback((taskId: string, updates: Partial<Task>) => {
    setTasks(prev => (prev || []).map(t =>
      t.id === taskId ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
    ))
  }, [])

  const handleDeleteTask = useCallback((taskId: string) => {
    setTasks(prev => (prev || []).filter(t => t.id !== taskId))
    setNotification('任务已删除')
    setTimeout(() => setNotification(null), 3000)
  }, [])

  const handleAddTask = (newTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const task: Task = {
      ...newTask,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    saveTasks([...(tasks || []), task])
    setShowAddModal(false)
    setNotification('任务已添加')
    setTimeout(() => setNotification(null), 3000)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0]
      if (!file) return
      const text = await file.text()
      try {
        const imported = JSON.parse(text)
        const newTasks = Array.isArray(imported) ? imported : imported.tasks || []
        const tasksWithIds = newTasks.map((t: any) => ({
          ...t,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }))
        saveTasks([...(tasks || []), ...tasksWithIds])
        setNotification(`成功导入 ${tasksWithIds.length} 个任务`)
        setTimeout(() => setNotification(null), 3000)
      } catch {
        setNotification('导入失败，请检查文件格式')
        setTimeout(() => setNotification(null), 3000)
      }
    }
    input.click()
  }

  const handleExport = () => {
    if (!tasks) return
    const data = JSON.stringify(tasks, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'tasks.json'
    a.click()
    URL.revokeObjectURL(url)
    setNotification('导出成功')
    setTimeout(() => setNotification(null), 3000)
  }

  if (!mounted || loading || !tasksLoaded || tasks === null) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#faf9f5' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Spin size="large" description="加载中..." />
        </div>
      </Layout>
    )
  }

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return '管理员'
      case 'manager': return '项目经理'
      case 'user': return '普通用户'
      default: return role
    }
  }

  const renderContent = () => {
    if (currentPage === 'overview') {
      return <AIReporter tasks={tasks} teams={teams} projects={projects} />
    }

    if (currentPage === 'ranking') {
      return <RankingStats tasks={tasks} />
    }

    if (currentPage === 'projects') {
      return <ProjectsPage tasks={tasks} />
    }

    if (currentPage === 'teams') {
      return <TeamsPage tasks={tasks} />
    }

    if (currentPage === 'kanban') {
      return (
        <KanbanBoard
          tasks={tasks}
          onTasksChange={saveTasks}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          projects={projects}
          teams={teams}
        />
      )
    }

    return (
      <div style={{ color: '#666', textAlign: 'center', padding: 50 }}>
        页面建设中
      </div>
    )
  }

  const getPageTitle = () => {
    switch (currentPage) {
      case 'kanban': return '看板视图'
      case 'overview': return 'AI概览'
      case 'ranking': return '统计排名'
      case 'projects': return '项目列表'
      case 'teams': return '团队管理'
      default: return ''
    }
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#faf9f5' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={220}
        style={{
          background: '#ffffff',
          borderRight: '1px solid #e8e6dc',
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? 0 : '0 20px',
          borderBottom: '1px solid #e8e6dc',
        }}>
          {collapsed ? (
            <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #d97757, #c9684a)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(217, 119, 87, 0.25)' }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: 14, fontFamily: "'Poppins', Arial, sans-serif" }}>PM</span>
            </div>
          ) : (
            <Title level={5} style={{ margin: 0, fontWeight: 600, fontFamily: "'Poppins', Arial, sans-serif" }}>项目管理</Title>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[currentPage]}
          items={menuItems}
          onClick={({ key }) => setCurrentPage(key)}
          theme="light"
          style={{ borderRight: 'none', padding: '12px 8px' }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 220, transition: 'all 0.3s ease' }}>
        <Header style={{
          padding: '0 28px',
          background: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #e8e6dc',
          position: 'sticky',
          top: 0,
          zIndex: 99,
        }}>
          <Space>
            {collapsed ? (
              <MenuUnfoldOutlined onClick={() => setCollapsed(!collapsed)} style={{ fontSize: 18, color: '#666' }} />
            ) : (
              <MenuFoldOutlined onClick={() => setCollapsed(!collapsed)} style={{ fontSize: 18, color: '#666' }} />
            )}
            <Title level={4} style={{ margin: 0, fontWeight: 500 }}>{getPageTitle()}</Title>
          </Space>
          <Space size={16}>
            {currentPage === 'kanban' && (
              <>
                <Button icon={<ImportOutlined />} onClick={handleImport}>导入</Button>
                <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={() => {
                    localStorage.setItem('kanban_tasks', JSON.stringify(tasks))
                    setNotification('数据已保存')
                    setTimeout(() => setNotification(null), 3000)
                  }}
                  style={{ borderRadius: 8, background: '#788c5d' }}
                >
                  保存
                </Button>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setShowAddModal(true)}
                  style={{ borderRadius: 8 }}
                >
                  添加任务
                </Button>
              </>
            )}
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer', padding: '4px 8px', borderRadius: 8 }}>
                <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1a1a1a' }} />
                <span style={{ fontWeight: 500 }}>{user?.name}</span>
                <span style={{ fontSize: 12, color: '#999' }}>{getRoleName(user?.role || '')}</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{
          margin: 28,
          padding: currentPage === 'kanban' ? 0 : 28,
          background: '#ffffff',
          borderRadius: 20,
          minHeight: 'calc(100vh - 113px)',
          overflow: 'auto',
          border: '1px solid #e8e6dc',
          boxShadow: '0 2px 12px rgba(20, 20, 19, 0.04)',
        }}>
          {notification && (
            <div style={{
              position: 'fixed',
              top: 88,
              right: 28,
              padding: '14px 24px',
              background: 'linear-gradient(135deg, #d97757, #c9684a)',
              color: '#fff',
              borderRadius: 12,
              zIndex: 1000,
              fontSize: 14,
              fontFamily: "'Poppins', Arial, sans-serif",
              fontWeight: 500,
              boxShadow: '0 6px 24px rgba(217, 119, 87, 0.35)',
            }}>
              {notification}
            </div>
          )}
          {renderContent()}
        </Content>
      </Layout>

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleUpdateTask}
          user={user}
        />
      )}

      {showAddModal && (
        <AddTaskModal onClose={() => setShowAddModal(false)} onAdd={handleAddTask} />
      )}

      <Modal
        title={<Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif" }}>确认清除所有数据</Text>}
        open={showClearConfirm}
        onCancel={() => setShowClearConfirm(false)}
        footer={[
          <Button key="cancel" onClick={() => setShowClearConfirm(false)} style={{ borderRadius: 8 }}>
            取消
          </Button>,
          <Button
            key="confirm"
            type="primary"
            danger
            onClick={handleClearAllData}
            style={{ borderRadius: 8, background: '#ef4444' }}
          >
            确认清除
          </Button>,
        ]}
        centered
        style={{ borderRadius: 16 }}
      >
        <div style={{ padding: '16px 0' }}>
          <Text style={{ fontFamily: "'Lora', Georgia, serif", color: '#141413' }}>
            确定要清除所有任务数据吗？此操作不可恢复，所有任务记录将被永久删除。
          </Text>
        </div>
      </Modal>
    </Layout>
  )
}

function getDefaultTasks(): Task[] {
  return [
    { id: generateId(), title: '完成登录模块开发', description: '实现用户名密码登录', assignee: '张三', dueDate: '2026-05-10', priority: 'high', status: 'in_progress', projectId: 'p1', teamId: 't1', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: generateId(), title: '设计数据库架构', description: '完成用户表权限表设计', assignee: '李四', dueDate: '2026-05-05', priority: 'urgent', status: 'blocked', projectId: 'p1', teamId: 't2', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: generateId(), title: '编写API文档', description: '整理REST API文档', assignee: '王五', dueDate: '2026-05-08', priority: 'medium', status: 'not_started', projectId: 'p2', teamId: 't2', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: generateId(), title: '前端页面开发', description: '首页和个人中心', assignee: '赵六', dueDate: '2026-05-12', priority: 'high', status: 'in_progress', projectId: 'p2', teamId: 't1', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: generateId(), title: '性能优化', description: '优化页面加载速度', assignee: '钱七', dueDate: '2026-05-15', priority: 'medium', status: 'not_started', projectId: 'p3', teamId: 't1', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ]
}