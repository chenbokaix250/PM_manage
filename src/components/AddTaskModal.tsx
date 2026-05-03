'use client'

import { useState } from 'react'
import { Modal, Form, Input, Select, DatePicker, Button, Space, message } from 'antd'
import { ThunderboltOutlined } from '@ant-design/icons'
import { Task, Priority, TaskStatus, COLUMNS, STATUS_CONFIG, DEFAULT_PROJECTS, DEFAULT_TEAMS } from '@/lib/types'

interface AddTaskModalProps {
  onClose: () => void
  onAdd: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
}

const ASSIGNEES = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑十一', '冯十二']
const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent']

export function AddTaskModal({ onClose, onAdd }: AddTaskModalProps) {
  const [form] = Form.useForm()
  const [showAI, setShowAI] = useState(false)
  const [aiInput, setAiInput] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()

  const handleSubmit = (values: any) => {
    onAdd({
      title: values.title,
      description: values.description || '',
      assignee: values.assignee,
      dueDate: values.dueDate?.format('YYYY-MM-DD') || '',
      priority: values.priority,
      status: values.status || 'not_started',
      projectId: values.projectId,
      teamId: values.teamId,
    })
    onClose()
  }

  const handleAIAnalyze = async () => {
    if (!aiInput.trim()) return
    setAnalyzing(true)

    try {
      const res = await fetch('/api/analyze-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: aiInput }),
      })
      const data = await res.json()

      if (data.tasks?.length > 0) {
        const t = data.tasks[0]
        form.setFieldsValue({
          title: t.title || '',
          assignee: t.assignee || ASSIGNEES[0],
          dueDate: t.dueDate ? new Date(t.dueDate) : null,
          priority: t.priority || 'medium',
          status: t.status || 'not_started',
          description: t.description || '',
        })
        setShowAI(false)
        messageApi.success('AI分析完成，已填充表单')
      }
    } catch {
      messageApi.error('分析失败，请重试')
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <Modal
      title="添加任务"
      open={true}
      onCancel={onClose}
      footer={null}
      width={500}
    >
      {contextHolder}
      <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ priority: 'medium', status: 'not_started' }}>
        <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入任务标题' }]}>
          <Input placeholder="输入任务标题" />
        </Form.Item>

        <Form.Item name="description" label="描述">
          <Input.TextArea rows={2} placeholder="任务详细描述..." />
        </Form.Item>

        <Space style={{ width: '100%' }} size={16}>
          <Form.Item name="projectId" label="所属项目" style={{ flex: 1 }}>
            <Select allowClear placeholder="选择项目">
              {DEFAULT_PROJECTS.map(p => <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>)}
            </Select>
          </Form.Item>

          <Form.Item name="teamId" label="所属团队" style={{ flex: 1 }}>
            <Select allowClear placeholder="选择团队">
              {DEFAULT_TEAMS.map(t => <Select.Option key={t.id} value={t.id}>{t.name}</Select.Option>)}
            </Select>
          </Form.Item>
        </Space>

        <Space style={{ width: '100%' }} size={16}>
          <Form.Item name="assignee" label="负责人" style={{ flex: 1 }}>
            <Select>
              {ASSIGNEES.map(a => <Select.Option key={a} value={a}>{a}</Select.Option>)}
            </Select>
          </Form.Item>

          <Form.Item name="priority" label="优先级" style={{ flex: 1 }}>
            <Select>
              <Select.Option value="low">低</Select.Option>
              <Select.Option value="medium">中</Select.Option>
              <Select.Option value="high">高</Select.Option>
              <Select.Option value="urgent">紧急</Select.Option>
            </Select>
          </Form.Item>
        </Space>

        <Space style={{ width: '100%' }} size={16}>
          <Form.Item name="dueDate" label="截止日期" style={{ flex: 1 }}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="status" label="状态" style={{ flex: 1 }}>
            <Select>
              {COLUMNS.map(s => <Select.Option key={s} value={s}>{STATUS_CONFIG[s].title}</Select.Option>)}
            </Select>
          </Form.Item>
        </Space>

        <Form.Item style={{ marginTop: 24 }}>
          <Space>
            <Button type="primary" htmlType="submit">添加任务</Button>
            <Button onClick={() => setShowAI(!showAI)} icon={<ThunderboltOutlined />}>
              AI智能添加
            </Button>
          </Space>
        </Form.Item>
      </Form>

      {showAI && (
        <div style={{ marginTop: 16, padding: 16, background: '#f9f0ff', borderRadius: 8 }}>
          <p style={{ marginBottom: 8, color: '#722ed1' }}>输入任务描述，AI将自动提取信息</p>
          <Input.TextArea
            value={aiInput}
            onChange={e => setAiInput(e.target.value)}
            rows={2}
            placeholder="例如：本周要完成登录功能开发，张三负责，周五截止，高优先级"
          />
          <Button
            type="primary"
            loading={analyzing}
            onClick={handleAIAnalyze}
            style={{ marginTop: 8, background: '#722ed1' }}
          >
            {analyzing ? '分析中...' : '开始分析'}
          </Button>
        </div>
      )}
    </Modal>
  )
}