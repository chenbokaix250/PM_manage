'use client'

import { useMemo } from 'react'
import { Table, Card, Typography, Tag, Space } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { Task, STATUS_CONFIG, PRIORITY_CONFIG, DIFFICULTY_CONFIG } from '@/lib/types'

interface ProjectRanking {
  id: string
  name: string
  totalTasks: number
  completedTasks: number
  completionRate: number
  blockedRate: number
  avgPriority: number
  avgDifficulty: number
}

interface PersonRanking {
  name: string
  totalTasks: number
  completedTasks: number
  completionRate: number
  blockedTasks: number
  overdueTasks: number
  score: number
  level: string
}

interface RankingStatsProps {
  tasks: Task[]
}

export function RankingStats({ tasks }: RankingStatsProps) {
  const projectRanking = useMemo(() => {
    const projectMap = new Map<string, { name: string; tasks: Task[] }>()

    tasks.forEach(task => {
      const projectId = task.projectId || 'default'
      const projectName = task.projectId ? `项目-${projectId.slice(0, 6)}` : '默认项目'
      if (!projectMap.has(projectId)) {
        projectMap.set(projectId, { name: projectName, tasks: [] })
      }
      projectMap.get(projectId)!.tasks.push(task)
    })

    return Array.from(projectMap.entries()).map(([id, { name, tasks: projectTasks }]) => {
      const total = projectTasks.length
      const completed = projectTasks.filter(t => t.status === 'completed').length
      const blocked = projectTasks.filter(t => t.status === 'blocked').length
      const priorityValues = { low: 1, medium: 2, high: 3, urgent: 4 }
      const avgPriority = total > 0 ? projectTasks.reduce((sum, t) => sum + (priorityValues[t.priority] || 2), 0) / total : 0

      return {
        id,
        name,
        totalTasks: total,
        completedTasks: completed,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        blockedRate: total > 0 ? Math.round((blocked / total) * 100) : 0,
        avgPriority: Math.round(avgPriority * 10) / 10,
        avgDifficulty: 2,
      }
    }).sort((a, b) => b.completionRate - a.completionRate)
  }, [tasks])

  const personRanking = useMemo(() => {
    const personMap = new Map<string, PersonRanking>()

    tasks.forEach(task => {
      if (!personMap.has(task.assignee)) {
        personMap.set(task.assignee, {
          name: task.assignee,
          totalTasks: 0,
          completedTasks: 0,
          completionRate: 0,
          blockedTasks: 0,
          overdueTasks: 0,
          score: 0,
          level: '',
        })
      }
      const p = personMap.get(task.assignee)!
      p.totalTasks++
      if (task.status === 'completed') p.completedTasks++
      if (task.status === 'blocked') p.blockedTasks++
      if (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed') {
        p.overdueTasks++
      }
    })

    return Array.from(personMap.values()).map(p => {
      p.completionRate = p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 0
      // 计算评分：完成率*0.4 + (1-阻塞率)*0.3 + (1-逾期率)*0.3
      const blockedRate = p.totalTasks > 0 ? p.blockedTasks / p.totalTasks : 0
      const overdueRate = p.totalTasks > 0 ? p.overdueTasks / p.totalTasks : 0
      p.score = Math.round((p.completionRate * 0.4 + (1 - blockedRate) * 30 + (1 - overdueRate) * 30))

      if (p.score >= 90) p.level = '优秀'
      else if (p.score >= 75) p.level = '良好'
      else if (p.score >= 60) p.level = '一般'
      else p.level = '需改进'

      return p
    }).sort((a, b) => b.score - a.score)
  }, [tasks])

  const projectColumns: ColumnsType<ProjectRanking> = [
    { title: '排名', key: 'rank', render: (_, __, idx) => idx + 1, width: 60 },
    { title: '项目名称', dataIndex: 'name', key: 'name' },
    { title: '总任务', dataIndex: 'totalTasks', key: 'totalTasks', width: 80 },
    { title: '完成', dataIndex: 'completedTasks', key: 'completedTasks', width: 60 },
    { title: '完成率', dataIndex: 'completionRate', key: 'completionRate', width: 80,
      render: (v) => <Tag color={v >= 80 ? 'green' : v >= 50 ? 'orange' : 'red'}>{v}%</Tag> },
    { title: '阻塞率', dataIndex: 'blockedRate', key: 'blockedRate', width: 80,
      render: (v) => <Tag color={v > 20 ? 'red' : v > 10 ? 'orange' : 'green'}>{v}%</Tag> },
    { title: '均权优先级', dataIndex: 'avgPriority', key: 'avgPriority', width: 100 },
  ]

  const personColumns: ColumnsType<PersonRanking> = [
    { title: '排名', key: 'rank', render: (_, __, idx) => idx + 1, width: 60 },
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '总任务', dataIndex: 'totalTasks', key: 'totalTasks', width: 80 },
    { title: '完成', dataIndex: 'completedTasks', key: 'completedTasks', width: 60 },
    { title: '阻塞', dataIndex: 'blockedTasks', key: 'blockedTasks', width: 60 },
    { title: '逾期', dataIndex: 'overdueTasks', key: 'overdueTasks', width: 60 },
    { title: '完成率', dataIndex: 'completionRate', key: 'completionRate', width: 80,
      render: (v) => <Tag color={v >= 80 ? 'green' : v >= 50 ? 'orange' : 'red'}>{v}%</Tag> },
    { title: '评分', dataIndex: 'score', key: 'score', width: 80,
      render: (v) => <Tag color={v >= 90 ? 'green' : v >= 75 ? 'blue' : v >= 60 ? 'orange' : 'red'}>{v}</Tag> },
    { title: '等级', dataIndex: 'level', key: 'level', width: 80,
      render: (v) => {
        const color = v === '优秀' ? 'green' : v === '良好' ? 'blue' : v === '一般' ? 'orange' : 'red'
        return <Tag color={color}>{v}</Tag>
      }},
  ]

  return (
    <div className="space-y-6">
      <Card title="项目排名" size="small">
        <Table
          columns={projectColumns}
          dataSource={projectRanking}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      <Card title="人员排名" size="small">
        <Table
          columns={personColumns}
          dataSource={personRanking}
          rowKey="name"
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  )
}