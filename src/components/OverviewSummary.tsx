'use client'

import { useState, useEffect } from 'react'
import { Card, Typography, Space, Tag, Button, Spin, Row, Col, Progress, Divider } from 'antd'
import { ThunderboltOutlined, RobotOutlined, FireOutlined, WarningOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useAuth } from '@/hooks/useAuth'
import { DEFAULT_PROJECTS, DEFAULT_TEAMS, Task } from '@/lib/types'

const { Title, Text, Paragraph } = Typography

interface AISummary {
  period: string
  overallScore: number
  healthStatus: string
  overallEvaluation: string
  keyInsights: string[]
  recommendations: string[]
  projectSummary: {
    total: number
    completed: number
    blocked: number
    avgScore: number
    topProject: any
    problemProjects: any[]
  }
  teamSummary: {
    total: number
    topPerformers: { name: string; leader: string; score: number }[]
    needsAttention: any[]
    avgScore: number
  }
  generatedAt: string
}

interface OverviewSummaryProps {
  tasks: Task[]
}

export function OverviewSummary({ tasks }: OverviewSummaryProps) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<AISummary | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const projects = DEFAULT_PROJECTS
  const teams = DEFAULT_TEAMS

  useEffect(() => {
    fetchAISummary()
  }, [])

  const fetchAISummary = async () => {
    setRefreshing(true)
    try {
      const projectStats = projects.map(project => {
        const projectTasks = tasks.filter(t => t.projectId === project.id)
        const totalTasks = projectTasks.length
        const completedTasks = projectTasks.filter(t => t.status === 'completed').length
        const blockedTasks = projectTasks.filter(t => t.status === 'blocked').length
        const overdueTasks = projectTasks.filter(t => {
          if (!t.dueDate || t.status === 'completed') return false
          return new Date(t.dueDate) < new Date()
        }).length

        const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0
        const blockedRate = totalTasks > 0 ? blockedTasks / totalTasks : 0
        const overdueRate = totalTasks > 0 ? overdueTasks / totalTasks : 0
        const score = Math.round((completionRate * 40 + (1 - blockedRate) * 30 + (1 - overdueRate) * 30) * 100)

        return {
          name: project.name,
          totalTasks,
          completedTasks,
          blockedTasks,
          overdueTasks,
          score,
        }
      })

      const teamStats = teams.map(team => {
        const teamTasks = tasks.filter(t => t.teamId === team.id)
        const totalTasks = teamTasks.length
        const completedTasks = teamTasks.filter(t => t.status === 'completed').length
        const blockedTasks = teamTasks.filter(t => t.status === 'blocked').length
        const overdueTasks = teamTasks.filter(t => {
          if (!t.dueDate || t.status === 'completed') return false
          return new Date(t.dueDate) < new Date()
        }).length

        const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0
        const blockedRate = totalTasks > 0 ? blockedTasks / totalTasks : 0
        const overdueRate = totalTasks > 0 ? overdueTasks / totalTasks : 0
        const score = Math.round((completionRate * 40 + (1 - blockedRate) * 30 + (1 - overdueRate) * 30) * 100)

        return {
          name: team.name,
          leader: team.leader,
          totalTasks,
          completedTasks,
          blockedTasks,
          overdueTasks,
          score,
        }
      })

      const res = await fetch('/api/ai-overview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects: projectStats, teams: teamStats, period: '本周' }),
      })

      const data = await res.json()
      if (data.summary) {
        setSummary(data.summary)
      }
    } catch (error) {
      console.error('Failed to fetch AI summary:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  if (loading) {
    return (
      <Card style={{ borderRadius: 16, border: '1px solid #e8e6dc' }}>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" />
          <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>AI 正在分析项目与团队状态...</Text>
        </div>
      </Card>
    )
  }

  if (!summary) {
    return null
  }

  const statusColor = {
    '优秀': '#788c5d',
    '良好': '#6a9bcc',
    '一般': '#d97757',
    '需改进': '#ef4444',
  }[summary.healthStatus] || '#b0aea5'

  const scoreColor = summary.overallScore >= 80
    ? '#788c5d'
    : summary.overallScore >= 70
    ? '#6a9bcc'
    : summary.overallScore >= 60
    ? '#d97757'
    : '#ef4444'

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <RobotOutlined style={{ fontSize: 20, color: '#d97757' }} />
          <Title level={4} style={{ margin: 0, fontFamily: "'Poppins', Arial, sans-serif" }}>AI 项目与团队概览</Title>
        </Space>
        <Button
          icon={<ThunderboltOutlined />}
          onClick={fetchAISummary}
          loading={refreshing}
          style={{ borderRadius: 8 }}
        >
          刷新分析
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card
            size="small"
            style={{
              borderRadius: 16,
              border: '1px solid #e8e6dc',
              background: `linear-gradient(135deg, ${statusColor}15, ${statusColor}08)`,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary" style={{ fontSize: 12, fontFamily: "'Poppins', Arial, sans-serif" }}>综合评分</Text>
              <div style={{ fontSize: 48, fontWeight: 700, color: scoreColor, fontFamily: "'Poppins', Arial, sans-serif", lineHeight: 1.2 }}>
                {summary.overallScore}
              </div>
              <Tag
                style={{
                  background: statusColor,
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  fontWeight: 600,
                  fontFamily: "'Poppins', Arial, sans-serif",
                }}
              >
                {summary.healthStatus}
              </Tag>
            </div>
          </Card>
        </Col>

        <Col span={16}>
          <Card
            size="small"
            style={{
              borderRadius: 16,
              border: '1px solid #e8e6dc',
              height: '100%',
            }}
          >
            <div style={{ marginBottom: 12 }}>
              <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif", fontSize: 14 }}>整体评价</Text>
            </div>
            <Paragraph style={{ margin: 0, fontSize: 13, color: '#141413', fontFamily: "'Lora', Georgia, serif" }}>
              {summary.overallEvaluation}
            </Paragraph>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card
            size="small"
            style={{ borderRadius: 16, border: '1px solid #e8e6dc' }}
            title={
              <Space>
                <FireOutlined style={{ color: '#d97757' }} />
                <span style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>项目概况</span>
              </Space>
            }
          >
            {summary.projectSummary && (
              <Row gutter={[8, 8]}>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: '#faf9f5', borderRadius: 12 }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#141413', fontFamily: "'Poppins', Arial, sans-serif" }}>{summary.projectSummary.total}</div>
                    <Text type="secondary" style={{ fontSize: 11 }}>项目总数</Text>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: 'rgba(120, 140, 93, 0.1)', borderRadius: 12 }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#788c5d', fontFamily: "'Poppins', Arial, sans-serif" }}>{summary.projectSummary.completed}</div>
                    <Text type="secondary" style={{ fontSize: 11 }}>进展顺利</Text>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: summary.projectSummary.blocked > 0 ? 'rgba(217, 119, 87, 0.1)' : '#faf9f5', borderRadius: 12 }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: summary.projectSummary.blocked > 0 ? '#d97757' : '#b0aea5', fontFamily: "'Poppins', Arial, sans-serif" }}>{summary.projectSummary.blocked}</div>
                    <Text type="secondary" style={{ fontSize: 11 }}>存在阻塞</Text>
                  </div>
                </Col>
              </Row>
            )}
          </Card>
        </Col>

        <Col span={12}>
          <Card
            size="small"
            style={{ borderRadius: 16, border: '1px solid #e8e6dc' }}
            title={
              <Space>
                <CheckCircleOutlined style={{ color: '#6a9bcc' }} />
                <span style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>团队表现</span>
              </Space>
            }
          >
            {summary.teamSummary && (
              <Row gutter={[8, 8]}>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: '#faf9f5', borderRadius: 12 }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#141413', fontFamily: "'Poppins', Arial, sans-serif" }}>{summary.teamSummary.total}</div>
                    <Text type="secondary" style={{ fontSize: 11 }}>团队数量</Text>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: 'rgba(120, 140, 93, 0.1)', borderRadius: 12 }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#788c5d', fontFamily: "'Poppins', Arial, sans-serif" }}>{summary.teamSummary.topPerformers?.length || 0}</div>
                    <Text type="secondary" style={{ fontSize: 11 }}>优秀团队</Text>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center', padding: '12px 8px', background: (summary.teamSummary.needsAttention?.length || 0) > 0 ? 'rgba(239, 68, 68, 0.1)' : '#faf9f5', borderRadius: 12 }}>
                    <div style={{ fontSize: 24, fontWeight: 700, color: (summary.teamSummary.needsAttention?.length || 0) > 0 ? '#ef4444' : '#b0aea5', fontFamily: "'Poppins', Arial, sans-serif" }}>{summary.teamSummary.needsAttention?.length || 0}</div>
                    <Text type="secondary" style={{ fontSize: 11 }}>需关注</Text>
                  </div>
                </Col>
              </Row>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card
            size="small"
            style={{ borderRadius: 16, border: '1px solid #e8e6dc' }}
            title={
              <Space>
                <WarningOutlined style={{ color: '#d97757' }} />
                <span style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>关键洞察</span>
              </Space>
            }
          >
            <ul style={{ margin: 0, paddingLeft: 20, fontFamily: "'Lora', Georgia, serif" }}>
              {summary.keyInsights.map((insight, idx) => (
                <li key={idx} style={{ marginBottom: 8, fontSize: 13, color: '#141413' }}>
                  {insight}
                </li>
              ))}
            </ul>
          </Card>
        </Col>

        <Col span={12}>
          <Card
            size="small"
            style={{ borderRadius: 16, border: '1px solid #e8e6dc' }}
            title={
              <Space>
                <CheckCircleOutlined style={{ color: '#788c5d' }} />
                <span style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>优化建议</span>
              </Space>
            }
          >
            <ul style={{ margin: 0, paddingLeft: 20, fontFamily: "'Lora', Georgia, serif" }}>
              {summary.recommendations.map((rec, idx) => (
                <li key={idx} style={{ marginBottom: 8, fontSize: 13, color: '#141413' }}>
                  {rec}
                </li>
              ))}
            </ul>
          </Card>
        </Col>
      </Row>

      {summary.generatedAt && (
        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Text type="secondary" style={{ fontSize: 11, fontFamily: "'Poppins', Arial, sans-serif" }}>
            分析时间: {new Date(summary.generatedAt).toLocaleString('zh-CN')}
          </Text>
        </div>
      )}
    </div>
  )
}