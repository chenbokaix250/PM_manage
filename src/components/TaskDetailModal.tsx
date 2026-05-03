'use client'

import { useState, useEffect } from 'react'
import { Modal, Typography, Space, Tag, Divider, Row, Col, Card, Button, Input } from 'antd'
import {
  CalendarOutlined,
  UserOutlined,
  FlagOutlined,
  ClockCircleOutlined,
  FolderOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  PauseCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  SaveOutlined,
} from '@ant-design/icons'
import { Task, STATUS_CONFIG, PRIORITY_CONFIG, DEFAULT_PROJECTS, DEFAULT_TEAMS } from '@/lib/types'
import { User } from '@/lib/auth'

const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

interface TaskDetailModalProps {
  task: Task | null
  onClose: () => void
  onUpdate: (taskId: string, updates: Partial<Task>) => void
  user: User | null
}

const STATUS_ICONS: Record<string, React.ReactNode> = {
  not_started: <ClockCircleOutlined />,
  in_progress: <SyncOutlined spin />,
  blocked: <ExclamationCircleOutlined />,
  completed: <CheckCircleOutlined />,
  needs_review: <PauseCircleOutlined />,
}

const STATUS_COLORS: Record<string, string> = {
  not_started: '#b0aea5',
  in_progress: '#6a9bcc',
  blocked: '#d97757',
  completed: '#788c5d',
  needs_review: '#f59e0b',
}

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  urgent: { bg: 'rgba(217, 119, 87, 0.1)', text: '#d97757' },
  high: { bg: 'rgba(106, 155, 204, 0.1)', text: '#6a9bcc' },
  medium: { bg: 'rgba(120, 140, 93, 0.1)', text: '#788c5d' },
  low: { bg: 'rgba(176, 174, 165, 0.1)', text: '#b0aea5' },
}

export function TaskDetailModal({ task, onClose, onUpdate, user }: TaskDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editDescription, setEditDescription] = useState('')
  const [editTitle, setEditTitle] = useState('')

  const canEdit = user && (user.role === 'admin' || user.role === 'manager')

  useEffect(() => {
    if (task) {
      setEditDescription(task.description || '')
      setEditTitle(task.title || '')
      setIsEditing(false)
    }
  }, [task])

  if (!task) return null

  const statusConfig = STATUS_CONFIG[task.status]
  const priorityConfig = PRIORITY_CONFIG[task.priority]
  const priorityColors = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium
  const statusColor = STATUS_COLORS[task.status] || '#b0aea5'

  const project = task.projectId ? DEFAULT_PROJECTS.find(p => p.id === task.projectId) : null
  const team = task.teamId ? DEFAULT_TEAMS.find(t => t.id === task.teamId) : null

  const overdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed'

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '未设置'
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  const handleSave = () => {
    const updates: Partial<Task> = {}
    if (editTitle.trim() && editTitle.trim() !== task.title) {
      updates.title = editTitle.trim()
    }
    if (editDescription.trim() !== task.description) {
      updates.description = editDescription.trim()
    }
    if (Object.keys(updates).length > 0) {
      onUpdate(task.id, updates)
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditTitle(task.title || '')
    setEditDescription(task.description || '')
    setIsEditing(false)
  }

  return (
    <Modal
      open={!!task}
      onCancel={onClose}
      footer={null}
      width={640}
      centered
      style={{ borderRadius: 20, boxShadow: '0 20px 60px rgba(20, 20, 19, 0.2)' }}
    >
      <div style={{ padding: '8px 0' }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${statusColor}20, ${statusColor}10)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: statusColor,
              fontSize: 20,
            }}>
              {STATUS_ICONS[task.status]}
            </div>
            <div style={{ flex: 1 }}>
              {isEditing ? (
                <Input
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  style={{
                    fontSize: 18,
                    fontWeight: 600,
                    fontFamily: "'Poppins', Arial, sans-serif",
                    marginBottom: 8,
                    borderRadius: 8,
                  }}
                  placeholder="输入任务标题"
                />
              ) : (
                <Title level={4} style={{ margin: '0 0 8px 0', fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600, color: '#141413' }}>
                  {task.title}
                </Title>
              )}
              <Space size={4}>
                <Tag style={{
                  background: statusColor + '20',
                  color: statusColor,
                  border: 'none',
                  borderRadius: 8,
                  fontWeight: 500,
                }}>
                  {statusConfig.title}
                </Tag>
                <Tag style={{
                  background: priorityColors.bg,
                  color: priorityColors.text,
                  border: 'none',
                  borderRadius: 8,
                  fontWeight: 500,
                }}>
                  {priorityConfig.title}
                </Tag>
                {overdue && (
                  <Tag style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    border: 'none',
                    borderRadius: 8,
                    fontWeight: 500,
                  }}>
                    已逾期
                  </Tag>
                )}
              </Space>
            </div>
            {canEdit && !isEditing && (
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => setIsEditing(true)}
                style={{ color: '#b0aea5' }}
              >
                编辑
              </Button>
            )}
            {isEditing && (
              <Space>
                <Button size="small" onClick={handleCancel}>取消</Button>
                <Button size="small" type="primary" icon={<SaveOutlined />} onClick={handleSave}>
                  保存
                </Button>
              </Space>
            )}
          </div>
        </div>

        <Divider style={{ margin: '16px 0', borderColor: '#e8e6dc' }} />

        {/* Basic Info */}
        <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
          <Col span={12}>
            <Card size="small" style={{ borderRadius: 12, border: '1px solid #e8e6dc', background: '#faf9f5' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <UserOutlined style={{ fontSize: 16, color: '#b0aea5' }} />
                <div>
                  <Text type="secondary" style={{ fontSize: 11, fontFamily: "'Poppins', Arial, sans-serif", display: 'block' }}>负责人</Text>
                  <Text strong style={{ fontSize: 14, fontFamily: "'Poppins', Arial, sans-serif", color: '#141413' }}>{task.assignee}</Text>
                </div>
              </div>
            </Card>
          </Col>
          <Col span={12}>
            <Card size="small" style={{ borderRadius: 12, border: '1px solid #e8e6dc', background: '#faf9f5' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CalendarOutlined style={{ fontSize: 16, color: '#b0aea5' }} />
                <div>
                  <Text type="secondary" style={{ fontSize: 11, fontFamily: "'Poppins', Arial, sans-serif", display: 'block' }}>截止日期</Text>
                  <Text strong style={{ fontSize: 14, fontFamily: "'Poppins', Arial, sans-serif", color: overdue ? '#ef4444' : '#141413' }}>
                    {task.dueDate ? formatDate(task.dueDate) : '未设置'}
                  </Text>
                </div>
              </div>
            </Card>
          </Col>
        </Row>

        {/* Project & Team Info */}
        {(project || team) && (
          <>
            <Divider style={{ margin: '16px 0', borderColor: '#e8e6dc' }} />
            <Title level={5} style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600, marginBottom: 12, color: '#141413' }}>
              关联信息
            </Title>
            <Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
              {project && (
                <Col span={12}>
                  <Card size="small" style={{ borderRadius: 12, border: '1px solid #e8e6dc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'linear-gradient(135deg, #6a9bcc20, #6a9bcc10)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <FolderOutlined style={{ color: '#6a9bcc', fontSize: 16 }} />
                      </div>
                      <div>
                        <Text type="secondary" style={{ fontSize: 10, fontFamily: "'Poppins', Arial, sans-serif", display: 'block' }}>项目</Text>
                        <Text strong style={{ fontSize: 13, fontFamily: "'Poppins', Arial, sans-serif", color: '#141413' }}>{project.name}</Text>
                        <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
                          <Tag style={{
                            fontSize: 10,
                            padding: '0 6px',
                            borderRadius: 4,
                            background: project.complexity === 'high' ? 'rgba(217, 119, 87, 0.1)' : 'rgba(120, 140, 93, 0.1)',
                            color: project.complexity === 'high' ? '#d97757' : '#788c5d',
                            border: 'none',
                          }}>
                            {project.complexity === 'high' ? '高复杂度' : project.complexity === 'medium' ? '中复杂度' : '低'}
                          </Tag>
                        </div>
                      </div>
                    </div>
                    <Paragraph type="secondary" style={{ fontSize: 11, margin: '6px 0 0 0', fontFamily: "'Lora', Georgia, serif" }}>
                      {project.description}
                    </Paragraph>
                  </Card>
                </Col>
              )}
              {team && (
                <Col span={12}>
                  <Card size="small" style={{ borderRadius: 12, border: '1px solid #e8e6dc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'linear-gradient(135deg, #d9775720, #d9775710)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <TeamOutlined style={{ color: '#d97757', fontSize: 16 }} />
                      </div>
                      <div>
                        <Text type="secondary" style={{ fontSize: 10, fontFamily: "'Poppins', Arial, sans-serif", display: 'block' }}>团队</Text>
                        <Text strong style={{ fontSize: 13, fontFamily: "'Poppins', Arial, sans-serif", color: '#141413' }}>{team.name}</Text>
                        <Tag style={{
                          fontSize: 10,
                          padding: '0 6px',
                          borderRadius: 4,
                          background: 'rgba(217, 119, 87, 0.1)',
                          color: '#d97757',
                          border: 'none',
                          marginTop: 2,
                        }}>
                          组长: {team.leader}
                        </Tag>
                      </div>
                    </div>
                    <Paragraph type="secondary" style={{ fontSize: 11, margin: '6px 0 0 0', fontFamily: "'Lora', Georgia, serif" }}>
                      {team.description}
                    </Paragraph>
                  </Card>
                </Col>
              )}
            </Row>
          </>
        )}

        {/* Description - Editable */}
        <Divider style={{ margin: '16px 0', borderColor: '#e8e6dc' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Title level={5} style={{ fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600, margin: 0, color: '#141413' }}>
            任务描述
          </Title>
          {canEdit && !isEditing && (
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => setIsEditing(true)}
              style={{ fontSize: 12 }}
            >
              编辑
            </Button>
          )}
        </div>
        {isEditing ? (
          <TextArea
            value={editDescription}
            onChange={e => setEditDescription(e.target.value)}
            placeholder="输入任务描述..."
            rows={3}
            style={{
              fontFamily: "'Lora', Georgia, serif",
              borderRadius: 10,
              resize: 'none',
            }}
          />
        ) : (
          <Paragraph style={{ fontSize: 13, fontFamily: "'Lora', Georgia, serif", color: '#141413', lineHeight: 1.7, marginBottom: 16 }}>
            {task.description || '暂无描述'}
          </Paragraph>
        )}

        {/* Time Info */}
        <Divider style={{ margin: '16px 0', borderColor: '#e8e6dc' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space size={4}>
            <ClockCircleOutlined style={{ color: '#b0aea5', fontSize: 12 }} />
            <Text type="secondary" style={{ fontSize: 11, fontFamily: "'Poppins', Arial, sans-serif" }}>
              创建于 {new Date(task.createdAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
            </Text>
          </Space>
          <Text type="secondary" style={{ fontSize: 11, fontFamily: "'Poppins', Arial, sans-serif" }}>
            更新于 {new Date(task.updatedAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
        </div>
      </div>
    </Modal>
  )
}