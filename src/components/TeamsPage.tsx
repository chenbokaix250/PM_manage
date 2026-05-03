'use client'

import { useState, useMemo } from 'react'
import { Card, Table, Tag, Button, Space, Progress, Typography, Descriptions, Statistic, Row, Col, message, Modal, List } from 'antd'
import { TeamOutlined, ThunderboltOutlined, TrophyOutlined, UserOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { Task, Team, DEFAULT_TEAMS } from '@/lib/types'

const { Title, Text } = Typography

interface TeamsPageProps {
  tasks: Task[]
}

interface TeamStats {
  team: Team
  totalTasks: number
  completedTasks: number
  blockedTasks: number
  overdueTasks: number
  completionRate: number
  score: number
  rank: number
  members: string[]
}

interface AIResult {
  name: string
  score: number
  level: string
  evaluation: string
  suggestions: string
  internalRanking?: { name: string; score: number; tasksCompleted: number; level: string }[]
}

export function TeamsPage({ tasks }: TeamsPageProps) {
  const [teams] = useState<Team[]>(DEFAULT_TEAMS)
  const [messageApi, contextHolder] = message.useMessage()
  const [analyzingTeam, setAnalyzingTeam] = useState<string | null>(null)
  const [aiModalVisible, setAiModalVisible] = useState(false)
  const [aiResults, setAiResults] = useState<AIResult[]>([])
  const [aiLoading, setAiLoading] = useState(false)

  const teamStats = useMemo(() => {
    const stats = teams.map(team => {
      const teamTasks = tasks.filter(t => t.teamId === team.id)
      const totalTasks = teamTasks.length
      const completedTasks = teamTasks.filter(t => t.status === 'completed').length
      const blockedTasks = teamTasks.filter(t => t.status === 'blocked').length
      const overdueTasks = teamTasks.filter(t => {
        if (!t.dueDate || t.status === 'completed') return false
        return new Date(t.dueDate) < new Date()
      }).length
      const members = [...new Set(teamTasks.map(t => t.assignee))]

      const completionRate = totalTasks > 0 ? completedTasks / totalTasks : 0
      const blockedRate = totalTasks > 0 ? blockedTasks / totalTasks : 0
      const overdueRate = totalTasks > 0 ? overdueTasks / totalTasks : 0
      const score = Math.round((completionRate * 40 + (1 - blockedRate) * 30 + (1 - overdueRate) * 30) * 100)

      return {
        team,
        totalTasks,
        completedTasks,
        blockedTasks,
        overdueTasks,
        completionRate: totalTasks > 0 ? Math.round(completionRate * 100) : 0,
        score,
        members,
      }
    })

    stats.sort((a, b) => b.score - a.score)
    return stats.map((s, idx) => ({ ...s, rank: idx + 1 }))
  }, [teams, tasks])

  const handleAIAnalysis = async (teamId: string) => {
    setAnalyzingTeam(teamId)
    const team = teams.find(t => t.id === teamId)
    const teamTasks = tasks.filter(t => t.teamId === teamId)

    try {
      const res = await fetch('/api/ai-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: {
            type: 'team',
            teamName: team?.name,
            leader: team?.leader,
            totalTasks: teamTasks.length,
            completed: teamTasks.filter(t => t.status === 'completed').length,
            blocked: teamTasks.filter(t => t.status === 'blocked').length,
            overdue: teamTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed').length,
            members: [...new Set(teamTasks.map(t => t.assignee))],
          },
        }),
      })
      const data = await res.json()
      if (data.evaluations) {
        messageApi.success(`${team?.name} AI分析完成`)
      }
    } catch {
      messageApi.error('AI分析失败')
    } finally {
      setAnalyzingTeam(null)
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
            type: 'teams_ranking',
            teams: teamStats.map(t => ({
              name: t.team.name,
              leader: t.team.leader,
              totalTasks: t.totalTasks,
              completedTasks: t.completedTasks,
              blockedTasks: t.blockedTasks,
              overdueTasks: t.overdueTasks,
              completionRate: t.completionRate,
              score: t.score,
              rank: t.rank,
              members: t.members,
            })),
          },
        }),
      })
      const data = await res.json()
      if (data.evaluations && data.evaluations.length > 0) {
        setAiResults(data.evaluations)
        setAiModalVisible(true)
        messageApi.success('团队排名AI分析完成')
      }
    } catch {
      messageApi.error('AI分析失败')
    } finally {
      setAiLoading(false)
    }
  }

  const columns: ColumnsType<TeamStats> = [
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
      title: '团队',
      key: 'team',
      render: (_, record) => (
        <Space>
          <TeamOutlined style={{ color: '#d97757' }} />
          <Text strong style={{ fontFamily: "'Poppins', Arial, sans-serif" }}>{record.team.name}</Text>
        </Space>
      ),
    },
    {
      title: '组长',
      dataIndex: ['team', 'leader'],
      width: 100,
    },
    {
      title: '成员数',
      dataIndex: 'members',
      width: 80,
      render: (v) => <Tag style={{ background: 'rgba(106, 155, 204, 0.1)', color: '#6a9bcc', border: 'none', fontWeight: 500, borderRadius: 8 }}>{v.length}人</Tag>,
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
          loading={analyzingTeam === record.team.id}
          onClick={() => handleAIAnalysis(record.team.id)}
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
        <Title level={4} style={{ margin: 0, fontFamily: "'Poppins', Arial, sans-serif" }}><TeamOutlined style={{ color: '#d97757' }} /> 团队管理</Title>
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
            <Statistic title="团队总数" value={teams.length} prefix={<TeamOutlined style={{ color: '#d97757' }} />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 14, border: '1px solid #e8e6dc' }}>
            <Statistic
              title="总任务数"
              value={teamStats.reduce((sum, t) => sum + t.totalTasks, 0)}
              prefix={<TeamOutlined style={{ color: '#6a9bcc' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 14, border: '1px solid #e8e6dc' }}>
            <Statistic
              title="总阻塞数"
              value={teamStats.reduce((sum, t) => sum + t.blockedTasks, 0)}
              styles={{ content: { color: '#d97757' } }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ borderRadius: 14, border: '1px solid #e8e6dc' }}>
            <Statistic
              title="总逾期数"
              value={teamStats.reduce((sum, t) => sum + t.overdueTasks, 0)}
              styles={{ content: { color: '#6a9bcc' } }}
            />
          </Card>
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={teamStats}
        rowKey={r => r.team.id}
        pagination={false}
        size="middle"
        style={{ borderRadius: 16, overflow: 'hidden' }}
      />

      <div style={{ marginTop: 32 }}>
        <Title level={5} style={{ fontFamily: "'Poppins', Arial, sans-serif", marginBottom: 16 }}>团队详情</Title>
        <Row gutter={16}>
          {teams.map(team => {
            const stats = teamStats.find(s => s.team.id === team.id)
            return (
              <Col span={6} key={team.id} style={{ marginBottom: 16 }}>
                <Card
                  size="small"
                  style={{ borderRadius: 16, border: '1px solid #e8e6dc' }}
                  title={
                    <Space>
                      <TeamOutlined style={{ color: '#d97757' }} />
                      <span style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>{team.name}</span>
                    </Space>
                  }
                  extra={
                    <Space orientation="vertical" align="end">
                      <Tag style={{
                        background: 'rgba(217, 119, 87, 0.1)',
                        color: '#d97757',
                        border: 'none',
                        fontWeight: 500,
                        borderRadius: 8,
                      }}>
                        {team.leader}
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
                    <Descriptions.Item label="组长">{team.leader}</Descriptions.Item>
                    <Descriptions.Item label="描述">{team.description}</Descriptions.Item>
                    {stats && (
                      <>
                        <Descriptions.Item label="成员">{stats.members.join(', ')}</Descriptions.Item>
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
        title={<Space style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}><TrophyOutlined style={{ color: '#d97757' }} /> 团队AI排名分析</Space>}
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
                  <div style={{ marginLeft: 54, marginBottom: 12 }}>
                    <Text type="secondary" style={{ fontSize: 12, fontFamily: "'Lora', Georgia, serif" }}>
                      💡 建议: {item.suggestions}
                    </Text>
                  </div>
                )}

                {/* Internal Team Ranking */}
                {item.internalRanking && item.internalRanking.length > 0 && (
                  <div style={{ marginLeft: 54, marginTop: 12, background: '#faf9f5', borderRadius: 12, padding: '12px 16px' }}>
                    <Text strong style={{ fontSize: 12, fontFamily: "'Poppins', Arial, sans-serif", color: '#b0aea5', display: 'block', marginBottom: 8 }}>
                      👥 团队内部排名
                    </Text>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {item.internalRanking.map((member: any, memberIdx: number) => (
                        <div
                          key={member.name}
                          style={{
                            background: '#fff',
                            border: '1px solid #e8e6dc',
                            borderRadius: 8,
                            padding: '8px 12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            minWidth: 140,
                          }}
                        >
                          <span style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: memberIdx === 0 ? '#ffd700' : memberIdx === 1 ? '#c0c0c0' : memberIdx === 2 ? '#cd7f32' : '#b0aea5',
                            fontFamily: "'Poppins', Arial, sans-serif",
                          }}>
                            #{memberIdx + 1}
                          </span>
                          <span style={{ fontSize: 13, fontFamily: "'Poppins', Arial, sans-serif", color: '#141413', flex: 1 }}>
                            {member.name}
                          </span>
                          <Tag style={{
                            fontSize: 10,
                            padding: '0 4px',
                            borderRadius: 4,
                            background: member.level === '优秀' ? 'rgba(120, 140, 93, 0.15)' : member.level === '良好' ? 'rgba(106, 155, 204, 0.15)' : 'rgba(217, 119, 87, 0.15)',
                            color: member.level === '优秀' ? '#788c5d' : member.level === '良好' ? '#6a9bcc' : '#d97757',
                            border: 'none',
                          }}>
                            {member.score}分
                          </Tag>
                        </div>
                      ))}
                    </div>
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