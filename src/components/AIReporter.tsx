'use client'

import { useState } from 'react'
import { Card, Typography, Space, Tag, Button, Spin, Row, Col, Progress, Divider, List, Badge } from 'antd'
import {
  RobotOutlined,
  TeamOutlined,
  ProjectOutlined,
  TrophyOutlined,
  FireOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'

const { Title, Text, Paragraph } = Typography

interface TeamReport {
  name: string
  leader: string
  overallScore: number
  level: string
  summary: string
  stats: {
    total: number
    completed: number
    blocked: number
    overdue: number
    completionRate: number
  }
  internalRanking: { name: string; score: number; tasksCompleted: number; level: string }[]
  strengths: string[]
  risks: string[]
  suggestions: string[]
}

interface ProjectReport {
  name: string
  overallScore: number
  level: string
  summary: string
  stats: {
    total: number
    completed: number
    blocked: number
    overdue: number
    completionRate: number
  }
  strengths: string[]
  risks: string[]
  suggestions: string[]
  progress: string
}

interface AIReport {
  teamReports: TeamReport[]
  projectReports: ProjectReport[]
  overallSummary: string
  keyInsights: string[]
  priorityActions: string[]
}

interface AIReporterProps {
  tasks: any[]
  teams: any[]
  projects: any[]
}

export function AIReporter({ tasks, teams, projects }: AIReporterProps) {
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState<AIReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Prepare team data with aggregated stats from tasks
  const prepareTeamData = () => {
    return teams.map((team: any) => {
      const teamTasks = tasks.filter((t: any) => t.teamId === team.id)
      const completedTasks = teamTasks.filter((t: any) => t.status === 'completed').length
      const blockedTasks = teamTasks.filter((t: any) => t.status === 'blocked').length
      const overdueTasks = teamTasks.filter((t: any) => {
        if (t.status === 'completed') return false
        return t.dueDate && new Date(t.dueDate) < new Date()
      }).length
      const totalTasks = teamTasks.length
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

      // Calculate score based on completion rate, blocked, and overdue
      let score = completionRate * 0.5 + (100 - Math.min(30, blockedTasks * 5)) * 0.3 + (100 - Math.min(20, overdueTasks * 3)) * 0.2

      return {
        name: team.name,
        leader: team.leader,
        totalTasks,
        completedTasks,
        blockedTasks,
        overdueTasks,
        score: Math.round(score),
        members: [], // Members would come from a separate member list
      }
    })
  }

  // Prepare project data with aggregated stats from tasks
  const prepareProjectData = () => {
    return projects.map((project: any) => {
      const projectTasks = tasks.filter((t: any) => t.projectId === project.id)
      const completedTasks = projectTasks.filter((t: any) => t.status === 'completed').length
      const blockedTasks = projectTasks.filter((t: any) => t.status === 'blocked').length
      const overdueTasks = projectTasks.filter((t: any) => {
        if (t.status === 'completed') return false
        return t.dueDate && new Date(t.dueDate) < new Date()
      }).length
      const totalTasks = projectTasks.length
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

      let score = completionRate * 0.5 + (100 - Math.min(30, blockedTasks * 5)) * 0.3 + (100 - Math.min(20, overdueTasks * 3)) * 0.2

      return {
        name: project.name,
        description: project.description,
        totalTasks,
        completedTasks,
        blockedTasks,
        overdueTasks,
        score: Math.round(score),
        complexity: project.complexity,
        difficulty: project.difficulty,
      }
    })
  }

  const generateReport = async () => {
    setLoading(true)
    setError(null)

    try {
      const teamData = prepareTeamData()
      const projectData = prepareProjectData()

      const res = await fetch('/api/ai-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teams: teamData, projects: projectData, type: 'all' }),
      })

      const data = await res.json()

      if (data.success && data.report) {
        setReport(data.report)
      } else {
        setError('生成报告失败')
      }
    } catch (err) {
      setError('网络错误，请重试')
    } finally {
      setLoading(false)
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case '优秀': return '#788c5d'
      case '良好': return '#6a9bcc'
      case '一般': return '#d97757'
      case '需改进': return '#ef4444'
      default: return '#b0aea5'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#788c5d'
    if (score >= 75) return '#6a9bcc'
    if (score >= 65) return '#d97757'
    return '#ef4444'
  }

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Space>
          <RobotOutlined style={{ fontSize: 20, color: '#d97757' }} />
          <Title level={4} style={{ margin: 0, fontFamily: "'Poppins', Arial, sans-serif" }}>AI 综合分析报告</Title>
        </Space>
        <Button
          type="primary"
          icon={<ThunderboltOutlined />}
          onClick={generateReport}
          loading={loading}
          style={{
            background: 'linear-gradient(135deg, #d97757, #c9684a)',
            border: 'none',
            borderRadius: 10,
          }}
        >
          生成分析报告
        </Button>
      </div>

      {loading && (
        <Card style={{ borderRadius: 16, border: '1px solid #e8e6dc', textAlign: 'center', padding: 40 }}>
          <Spin size="large" />
          <Text type="secondary" style={{ display: 'block', marginTop: 16, fontFamily: "'Poppins', Arial, sans-serif" }}>
            AI 正在分析数据，生成综合报告，请稍候...
          </Text>
        </Card>
      )}

      {error && (
        <Card style={{ borderRadius: 16, border: '1px solid #ef4444', background: 'rgba(239, 68, 68, 0.05)' }}>
          <Text style={{ color: '#ef4444' }}>{error}</Text>
        </Card>
      )}

      {report && !loading && (
        <div>
          {/* Overall Summary Card */}
          <Card
            style={{
              borderRadius: 16,
              border: '1px solid #e8e6dc',
              marginBottom: 20,
              background: 'linear-gradient(135deg, #141413 0%, #2d2d2a 100%)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
              {/* Score Circle */}
              <div style={{
                position: 'relative',
                width: 120,
                height: 120,
                flexShrink: 0,
              }}>
                <svg viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="#3d3d3a"
                    strokeWidth="8"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke={getScoreColor(report.overallScore || 75)}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(report.overallScore || 75) * 3.39} 339`}
                    style={{ transition: 'stroke-dasharray 0.5s ease' }}
                  />
                </svg>
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                }}>
                  <div style={{
                    fontSize: 36,
                    fontWeight: 700,
                    color: '#faf9f5',
                    fontFamily: "'Poppins', Arial, sans-serif",
                    lineHeight: 1,
                  }}>
                    {report.overallScore || 75}
                  </div>
                  <div style={{
                    fontSize: 10,
                    color: '#b0aea5',
                    fontFamily: "'Poppins', Arial, sans-serif",
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                  }}>
                    评分
                  </div>
                </div>
              </div>

              {/* Info Section */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <TrophyOutlined style={{ fontSize: 20, color: '#d97757' }} />
                  <Text style={{ fontSize: 18, fontWeight: 600, color: '#faf9f5', fontFamily: "'Poppins', Arial, sans-serif" }}>
                    AI 综合分析报告
                  </Text>
                  <Tag style={{
                    background: getLevelColor(report.level || '良好') + '30',
                    color: getScoreColor(report.overallScore || 75),
                    border: 'none',
                    fontWeight: 600,
                    borderRadius: 6,
                    fontSize: 12,
                  }}>
                    {report.level || '良好'}
                  </Tag>
                </div>

                <Paragraph style={{ fontSize: 14, fontFamily: "'Lora', Georgia, serif", margin: 0, color: '#b0aea5', lineHeight: 1.6 }}>
                  {report.overallSummary}
                </Paragraph>

                {/* Quick Stats */}
                <div style={{ display: 'flex', gap: 24, marginTop: 16 }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 600, color: '#faf9f5', fontFamily: "'Poppins', Arial, sans-serif" }}>
                      {report.teamReports.length}
                    </div>
                    <div style={{ fontSize: 11, color: '#6a9bcc', fontFamily: "'Poppins', Arial, sans-serif" }}>团队</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 600, color: '#faf9f5', fontFamily: "'Poppins', Arial, sans-serif" }}>
                      {report.projectReports.length}
                    </div>
                    <div style={{ fontSize: 11, color: '#788c5d', fontFamily: "'Poppins', Arial, sans-serif" }}>项目</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 600, color: '#faf9f5', fontFamily: "'Poppins', Arial, sans-serif" }}>
                      {report.priorityActions.length}
                    </div>
                    <div style={{ fontSize: 11, color: '#d97757', fontFamily: "'Poppins', Arial, sans-serif" }}>待办</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Row gutter={16} style={{ marginBottom: 20 }}>
            {/* Key Insights */}
            <Col span={12}>
              <Card size="small" style={{ borderRadius: 16, border: '1px solid #e8e6dc', height: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <FireOutlined style={{ color: '#d97757' }} />
                  <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif" }}>关键洞察</Text>
                </div>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {report.keyInsights.map((insight, idx) => (
                    <li key={idx} style={{ marginBottom: 8, fontSize: 13, fontFamily: "'Lora', Georgia, serif", color: '#141413' }}>
                      {insight}
                    </li>
                  ))}
                </ul>
              </Card>
            </Col>
            {/* Priority Actions */}
            <Col span={12}>
              <Card size="small" style={{ borderRadius: 16, border: '1px solid #e8e6dc', height: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <WarningOutlined style={{ color: '#ef4444' }} />
                  <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif" }}>优先行动</Text>
                </div>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {report.priorityActions.map((action, idx) => (
                    <li key={idx} style={{ marginBottom: 8, fontSize: 13, fontFamily: "'Lora', Georgia, serif", color: '#141413' }}>
                      {action}
                    </li>
                  ))}
                </ul>
              </Card>
            </Col>
          </Row>

          {/* Team Reports */}
          {report.teamReports.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <TeamOutlined style={{ color: '#6a9bcc' }} />
                <Title level={5} style={{ margin: 0, fontFamily: "'Poppins', Arial, sans-serif" }}>团队分析报告</Title>
              </div>

              <Row gutter={16}>
                {report.teamReports.map((team, idx) => (
                  <Col span={12} key={team.name}>
                    <Card
                      size="small"
                      style={{
                        borderRadius: 16,
                        border: '1px solid #e8e6dc',
                        marginBottom: 16,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div>
                          <Space>
                            <div style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: idx === 0 ? 'linear-gradient(135deg, #ffd700, #ffb800)' : idx === 1 ? 'linear-gradient(135deg, #c0c0c0, #a8a8a8)' : '#e8e6dc',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              color: idx < 2 ? '#fff' : '#666',
                            }}>
                              {idx + 1}
                            </div>
                            <div>
                              <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif", fontSize: 15 }}>{team.name}</Text>
                              <div style={{ fontSize: 11, color: '#b0aea5', fontFamily: "'Poppins', Arial, sans-serif" }}>组长: {team.leader}</div>
                            </div>
                          </Space>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 24, fontWeight: 700, color: getScoreColor(team.overallScore), fontFamily: "'Poppins', Arial, sans-serif" }}>
                            {team.overallScore}
                          </div>
                          <Tag style={{
                            background: getLevelColor(team.level) + '20',
                            color: getLevelColor(team.level),
                            border: 'none',
                            fontWeight: 500,
                            borderRadius: 6,
                          }}>
                            {team.level}
                          </Tag>
                        </div>
                      </div>

                      <Paragraph style={{ fontSize: 12, fontFamily: "'Lora', Georgia, serif", color: '#666', margin: '8px 0' }}>
                        {team.summary}
                      </Paragraph>

                      <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                        <div style={{ flex: 1 }}>
                          <Text type="secondary" style={{ fontSize: 10 }}>完成进度</Text>
                          <Progress
                            percent={team.stats.completionRate}
                            size="small"
                            strokeColor={team.stats.completionRate >= 70 ? '#788c5d' : '#d97757'}
                          />
                        </div>
                        <div style={{ textAlign: 'center', minWidth: 50 }}>
                          <div style={{ fontSize: 16, fontWeight: 600, color: '#141413' }}>{team.stats.completed}/{team.stats.total}</div>
                          <Text type="secondary" style={{ fontSize: 10 }}>完成任务</Text>
                        </div>
                      </div>

                      {/* Internal Ranking */}
                      {team.internalRanking && team.internalRanking.length > 0 && (
                        <div style={{ marginBottom: 12 }}>
                          <Text type="secondary" style={{ fontSize: 11, fontFamily: "'Poppins', Arial, sans-serif", display: 'block', marginBottom: 6 }}>
                            👥 成员排名
                          </Text>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {team.internalRanking.map((member, mi) => (
                              <div
                                key={member.name}
                                style={{
                                  background: '#faf9f5',
                                  border: '1px solid #e8e6dc',
                                  borderRadius: 8,
                                  padding: '6px 10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 6,
                                }}
                              >
                                <span style={{
                                  fontSize: 10,
                                  fontWeight: 600,
                                  color: mi === 0 ? '#ffd700' : mi === 1 ? '#c0c0c0' : mi === 2 ? '#cd7f32' : '#b0aea5',
                                }}>
                                  #{mi + 1}
                                </span>
                                <span style={{ fontSize: 12, fontFamily: "'Poppins', Arial, sans-serif" }}>{member.name}</span>
                                <Tag style={{
                                  fontSize: 9,
                                  padding: '0 4px',
                                  borderRadius: 4,
                                  background: getLevelColor(member.level) + '20',
                                  color: getLevelColor(member.level),
                                  border: 'none',
                                }}>
                                  {member.score}
                                </Tag>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Strengths & Risks */}
                      <div style={{ display: 'flex', gap: 8 }}>
                        <div style={{ flex: 1 }}>
                          <Text type="secondary" style={{ fontSize: 10, display: 'block', marginBottom: 4 }}>✨ 亮点</Text>
                          {team.strengths.slice(0, 2).map((s, i) => (
                            <Tag key={i} style={{ fontSize: 10, borderRadius: 4, background: 'rgba(120, 140, 93, 0.1)', color: '#788c5d', border: 'none', marginBottom: 2 }}>
                              {s}
                            </Tag>
                          ))}
                        </div>
                        <div style={{ flex: 1 }}>
                          <Text type="secondary" style={{ fontSize: 10, display: 'block', marginBottom: 4 }}>⚠️ 风险</Text>
                          {team.risks.slice(0, 2).map((r, i) => (
                            <Tag key={i} style={{ fontSize: 10, borderRadius: 4, background: 'rgba(217, 119, 87, 0.1)', color: '#d97757', border: 'none', marginBottom: 2 }}>
                              {r}
                            </Tag>
                          ))}
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          )}

          {/* Project Reports */}
          {report.projectReports.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <ProjectOutlined style={{ color: '#788c5d' }} />
                <Title level={5} style={{ margin: 0, fontFamily: "'Poppins', Arial, sans-serif" }}>项目分析报告</Title>
              </div>

              <Row gutter={16}>
                {report.projectReports.map((project, idx) => (
                  <Col span={8} key={project.name}>
                    <Card
                      size="small"
                      style={{
                        borderRadius: 16,
                        border: '1px solid #e8e6dc',
                        marginBottom: 16,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif" }}>{project.name}</Text>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: 20, fontWeight: 700, color: getScoreColor(project.overallScore), fontFamily: "'Poppins', Arial, sans-serif" }}>
                            {project.overallScore}
                          </span>
                          <Tag style={{
                            fontSize: 10,
                            marginLeft: 4,
                            background: getLevelColor(project.level) + '20',
                            color: getLevelColor(project.level),
                            border: 'none',
                          }}>
                            {project.level}
                          </Tag>
                        </div>
                      </div>

                      <Progress
                        percent={project.stats.completionRate}
                        size="small"
                        strokeColor={project.stats.completionRate >= 70 ? '#788c5d' : '#d97757'}
                      />

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11 }}>
                        <Text type="secondary">阻塞: {project.stats.blocked}</Text>
                        <Text type="secondary">逾期: {project.stats.overdue}</Text>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          )}
        </div>
      )}
    </div>
  )
}