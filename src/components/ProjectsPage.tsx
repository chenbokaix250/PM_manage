'use client'

import { useState, useMemo } from 'react'
import { Card, Table, Tag, Button, Space, Progress, Typography, Descriptions, Statistic, Row, Col, message, Modal, List } from 'antd'
import { ProjectOutlined, ThunderboltOutlined, FolderOutlined, TrophyOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { Task, Project, DEFAULT_PROJECTS } from '@/lib/types'

const { Title, Text } = Typography

interface ProjectsPageProps {
  tasks: Task[]
}

interface ProjectStats {
  project: Project
  totalTasks: number
  completedTasks: number
  blockedTasks: number
  overdueTasks: number
  completionRate: number
  avgPriority: number
  workload: number
  score: number
  rank: number
}

interface AIResult {
  name: string
  score: number
  level: string
  evaluation: string
  suggestions: string
}

export function ProjectsPage({ tasks }: ProjectsPageProps) {
  const [projects] = useState<Project[]>(DEFAULT_PROJECTS)
  const [messageApi, contextHolder] = message.useMessage()
  const [analyzingProject, setAnalyzingProject] = useState<string | null>(null)
  const [aiModalVisible, setAiModalVisible] = useState(false)
  const [aiResults, setAiResults] = useState<AIResult[]>([])
  const [aiLoading, setAiLoading] = useState(false)

  const projectStats = useMemo(() => {
    const stats = projects.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id)
      const totalTasks = projectTasks.length
      const completedTasks = projectTasks.filter(t => t.status === 'completed').length
      const blockedTasks = projectTasks.filter(t => t.status === 'blocked').length
      const overdueTasks = projectTasks.filter(t => {
        if (!t.dueDate || t.status === 'completed') return false
        return new Date(t.dueDate) < new Date()
      }).length
      const priorityValues = { low: 1, medium: 2, high: 3, urgent: 4 }
      const avgPriority = totalTasks > 0
        ? projectTasks.reduce((sum, t) => sum + (priorityValues[t.priority] || 2), 0) / totalTasks
        : 0
      const workload = projectTasks.filter(t => t.status !== 'completed').length

      const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0
      const blockedRate = totalTasks > 0 ? blockedTasks / totalTasks : 0
      const overdueRate = totalTasks > 0 ? overdueTasks / totalTasks : 0
      const score = Math.round((completionRate * 40 + (1 - blockedRate) * 30 + (1 - overdueRate) * 30) * 100)

      return {
        project,
        totalTasks,
        completedTasks,
        blockedTasks,
        overdueTasks,
        completionRate: totalTasks > 0 ? Math.round(completionRate * 100) : 0,
        avgPriority: Math.round(avgPriority * 10) / 10,
        workload,
        score,
      }
    })

    stats.sort((a, b) => b.score - a.score)
    return stats.map((s, idx) => ({ ...s, rank: idx + 1 }))
  }, [projects, tasks])

  const handleAIAnalysis = async (projectId: string) => {
    setAnalyzingProject(projectId)
    const project = projects.find(p => p.id === projectId)
    const projectTasks = tasks.filter(t => t.projectId === projectId)

    try {
      const res = await fetch('/api/ai-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: {
            type: 'project',
            projectName: project?.name,
            totalTasks: projectTasks.length,
            completed: projectTasks.filter(t => t.status === 'completed').length,
            blocked: projectTasks.filter(t => t.status === 'blocked').length,
            overdue: projectTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed').length,
            avgPriority: projectStats.find(p => p.project.id === projectId)?.avgPriority || 0,
            description: project?.description,
            difficulty: project?.difficulty,
            complexity: project?.complexity,
          },
        }),
      })
      const data = await res.json()
      if (data.evaluations) {
        messageApi.success(`${project?.name} AI分析完成`)
      }
    } catch {
      messageApi.error('AI分析失败')
    } finally {
      setAnalyzingProject(null)
    }
  }

  const handleAIAnalysisAll = async () => {
    setAiLoading(true)
    try {
      const res = await fetch('/api/ai-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: {
            type: 'projects_ranking',
            projects: projectStats.map(p => ({
              name: p.project.name,
              totalTasks: p.totalTasks,
              completedTasks: p.completedTasks,
              blockedTasks: p.blockedTasks,
              overdueTasks: p.overdueTasks,
              completionRate: p.completionRate,
              score: p.score,
              rank: p.rank,
              description: p.project.description,
            })),
          },
        }),
      })
      const data = await res.json()
      if (data.evaluations && data.evaluations.length > 0) {
        setAiResults(data.evaluations)
        setAiModalVisible(true)
        messageApi.success('项目排名AI分析完成')
      }
    } catch {
      messageApi.error('AI分析失败')
    } finally {
      setAiLoading(false)
    }
  }

  const columns: ColumnsType<ProjectStats> = [
    {
      title: '排名',
      dataIndex: 'rank',
      width: 70,
      render: (v) => {
        if (v === 1) return <Tag style={{ background: 'linear-gradient(135deg, #ffd700, #ffb800)', border: 'none', color: '#fff', fontWeight: 600 }}>🥇 {v}</Tag>
        if (v === 2) return <Tag style={{ background: 'linear-gradient(135deg, #c0c0c0, #a8a8a8)', border: 'none', color: '#fff', fontWeight: 600 }}>🥈 {v}</Tag>
        if (v === 3) return <Tag style={{ background: 'linear-gradient(135deg, #cd7f32, #b8722d)', border: 'none', color: '#fff', fontWeight: 600 }}>🥉 {v}</Tag>
        return <Tag style={{ background: '#f5f4ef', border: '1px solid #e8e6dc', color: '#b0aea5', fontWeight: 600 }}>{v}</Tag>
      },
    },
    {
      title: '项目',
      key: 'project',
      render: (_, record) => (
        <Space>
          <FolderOutlined style={{ color: '#6a9bcc' }} />
          <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif" }}>{record.project.name}</Text>
        </Space>
      ),
    },
    {
      title: '总任务',
      dataIndex: 'totalTasks',
      width: 80,
    },
    {
      title: '完成',
      dataIndex: 'completedTasks',
      width: 60,
    },
    {
      title: '阻塞',
      dataIndex: 'blockedTasks',
      width: 60,
      render: (v) => v > 0 ? <Tag style={{ background: 'rgba(217, 119, 87, 0.1)', color: '#d97757', border: 'none', fontWeight: 500 }}>{v}</Tag> : v,
    },
    {
      title: '逾期',
      dataIndex: 'overdueTasks',
      width: 60,
      render: (v) => v > 0 ? <Tag style={{ background: 'rgba(106, 155, 204, 0.1)', color: '#6a9bcc', border: 'none', fontWeight: 500 }}>{v}</Tag> : v,
    },
    {
      title: '完成率',
      dataIndex: 'completionRate',
      width: 130,
      render: (v) => <Progress percent={v} size="small" strokeColor={v >= 80 ? '#788c5d' : v >= 50 ? '#d97757' : '#d97757'} />,
    },
    {
      title: '综合评分',
      dataIndex: 'score',
      width: 100,
      render: (v) => {
        const style = v >= 80
          ? { background: 'linear-gradient(135deg, #788c5d, #6a7d50)', color: '#fff', border: 'none', fontWeight: 600 }
          : v >= 60
          ? { background: 'linear-gradient(135deg, #6a9bcc, #5a8bb8)', color: '#fff', border: 'none', fontWeight: 600 }
          : v >= 40
          ? { background: 'linear-gradient(135deg, #d97757, #c9684a)', color: '#fff', border: 'none', fontWeight: 600 }
          : { background: 'linear-gradient(135deg, #b0aea5, #a0a09a)', color: '#fff', border: 'none', fontWeight: 600 }
        return <Tag style={style}>{v}</Tag>
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 110,
      render: (_, record) => (
        <Button
          size="small"
          icon={<ThunderboltOutlined />}
          loading={analyzingProject === record.project.id}
          onClick={() => handleAIAnalysis(record.project.id)}
          style={{ borderRadius: 8, fontFamily: "'Poppins', Arial, sans-serif" }}
        >
          AI分析
        </Button>
      ),
    },
  ]

  return (
    <div style={{ padding: 28 }}>
      {contextHolder}
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0, fontFamily: "'Poppins', Arial, sans-serif" }}><ProjectOutlined style={{ color: '#d97757' }} /> 项目列表</Title>
        <Button
          type="primary"
          icon={<TrophyOutlined />}
          onClick={handleAIAnalysisAll}
          loading={aiLoading}
          style={{
            fontFamily: "'Poppins', Arial, sans-serif",
            background: 'linear-gradient(135deg, #d97757, #c9684a)',
            border: 'none',
            borderRadius: 10,
            boxShadow: '0 4px 16px rgba(217, 119, 87, 0.25)',
          }}
        >
          AI综合排名分析
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 28 }}>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 14, border: '1px solid #e8e6dc' }}>
            <Statistic title="项目总数" value={projects.length} prefix={<ProjectOutlined style={{ color: '#d97757' }} />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 14, border: '1px solid #e8e6dc' }}>
            <Statistic
              title="总任务数"
              value={projectStats.reduce((sum, p) => sum + p.totalTasks, 0)}
              prefix={<ProjectOutlined style={{ color: '#6a9bcc' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 14, border: '1px solid #e8e6dc' }}>
            <Statistic
              title="总阻塞数"
              value={projectStats.reduce((sum, p) => sum + p.blockedTasks, 0)}
              styles={{ content: { color: '#d97757' } }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 14, border: '1px solid #e8e6dc' }}>
            <Statistic
              title="总逾期数"
              value={projectStats.reduce((sum, p) => sum + p.overdueTasks, 0)}
              styles={{ content: { color: '#6a9bcc' } }}
            />
          </Card>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={projectStats}
        rowKey={r => r.project.id}
        pagination={false}
        size="middle"
        style={{ borderRadius: 16, overflow: 'hidden' }}
      />

      <div style={{ marginTop: 32 }}>
        <Title level={5} style={{ fontFamily: "'Poppins', Arial, sans-serif", marginBottom: 16 }}>项目详情</Title>
        <Row gutter={16}>
          {projects.map(project => {
            const stats = projectStats.find(p => p.project.id === project.id)
            return (
              <Col span={8} key={project.id} style={{ marginBottom: 16 }}>
                <Card
                  size="small"
                  style={{ borderRadius: 16, border: '1px solid #e8e6dc' }}
                  title={
                    <Space>
                      <FolderOutlined style={{ color: '#6a9bcc' }} />
                      <span style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>{project.name}</span>
                    </Space>
                  }
                  extra={
                    <Space orientation="vertical" align="end">
                      <Tag style={{
                        background: project.complexity === 'high' ? 'rgba(217, 119, 87, 0.1)' : project.complexity === 'medium' ? 'rgba(106, 155, 204, 0.1)' : 'rgba(120, 140, 93, 0.1)',
                        color: project.complexity === 'high' ? '#d97757' : project.complexity === 'medium' ? '#6a9bcc' : '#788c5d',
                        border: 'none',
                        fontWeight: 500,
                        borderRadius: 8,
                      }}>
                        {project.complexity === 'high' ? '高复杂度' : project.complexity === 'medium' ? '中复杂度' : '低复杂度'}
                      </Tag>
                      {stats && (
                        <Tag style={{
                          background: stats.rank <= 3 ? 'linear-gradient(135deg, #d97757, #c9684a)' : '#f5f4ef',
                          color: stats.rank <= 3 ? '#fff' : '#b0aea5',
                          border: 'none',
                          fontWeight: 500,
                          borderRadius: 8,
                        }}>
                          排名 #{stats.rank}
                        </Tag>
                      )}
                    </Space>
                  }
                >
                  <Descriptions column={1} size="small" style={{ fontFamily: "'Lora', Georgia, serif" }}>
                    <Descriptions.Item label="难度">
                      {project.difficulty === 'simple' ? '简单' : project.difficulty === 'normal' ? '一般' : project.difficulty === 'complex' ? '复杂' : '很复杂'}
                    </Descriptions.Item>
                    <Descriptions.Item label="描述">{project.description}</Descriptions.Item>
                    {stats && (
                      <>
                        <Descriptions.Item label="完成率">{stats.completionRate}%</Descriptions.Item>
                        <Descriptions.Item label="评分">{stats.score}分</Descriptions.Item>
                      </>
                    )}
                  </Descriptions>
                </Card>
              </Col>
            )
          })}
        </Row>
      </div>

      <Modal
        title={<Space style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}><TrophyOutlined style={{ color: '#d97757' }} /> 项目AI排名分析</Space>}
        open={aiModalVisible}
        onCancel={() => setAiModalVisible(false)}
        footer={<Button onClick={() => setAiModalVisible(false)} style={{ borderRadius: 10 }}>关闭</Button>}
        width={680}
        style={{ borderRadius: 20 }}
      >
        <List
          dataSource={aiResults}
          renderItem={(item, idx) => (
            <List.Item style={{ borderBottom: '1px solid #e8e6dc', padding: '20px 0' }}>
              <div style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: idx === 0 ? 'linear-gradient(135deg, #ffd700, #ffb800)' : idx === 1 ? 'linear-gradient(135deg, #c0c0c0, #a8a8a8)' : idx === 2 ? 'linear-gradient(135deg, #cd7f32, #b8722d)' : 'linear-gradient(135deg, #e8e6dc, #d8d6cc)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    color: idx < 3 ? '#fff' : '#666',
                    fontFamily: "'Poppins', Arial, sans-serif",
                    fontSize: 18,
                    marginRight: 14,
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <Space>
                      <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif", fontSize: 16 }}>{item.name}</Text>
                      <Tag style={{
                        background: item.level === '优秀' ? 'rgba(120, 140, 93, 0.15)' : item.level === '良好' ? 'rgba(106, 155, 204, 0.15)' : item.level === '一般' ? 'rgba(217, 119, 87, 0.15)' : 'rgba(176, 174, 165, 0.15)',
                        color: item.level === '优秀' ? '#788c5d' : item.level === '良好' ? '#6a9bcc' : item.level === '一般' ? '#d97757' : '#b0aea5',
                        border: 'none',
                        fontWeight: 500,
                        borderRadius: 8,
                      }}>
                        {item.level} ({item.score}分)
                      </Tag>
                    </Space>
                  </div>
                </div>

                <div style={{ marginLeft: 54, marginBottom: 10 }}>
                  <Text style={{ fontFamily: "'Lora', Georgia, serif", color: '#141413', fontSize: 13 }}>{item.evaluation}</Text>
                </div>

                {item.suggestions && (
                  <div style={{ marginLeft: 54 }}>
                    <Text type="secondary" style={{ fontSize: 12, fontFamily: "'Lora', Georgia, serif" }}>
                      💡 建议: {item.suggestions}
                    </Text>
                  </div>
                )}
              </div>
            </List.Item>
          )}
        />
      </Modal>
    </div>
  )
}