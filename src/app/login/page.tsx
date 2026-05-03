'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { USERS, DEFAULT_PASSWORD, User } from '@/lib/auth'
import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { Layout, Form, Input, Button, Card, Typography, Space, Divider } from 'antd'

const { Title, Text } = Typography

interface LoginForm {
  username: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('pm_tool_auth')
    if (stored) {
      try {
        const user = JSON.parse(stored) as User
        if (user && user.username) {
          router.push('/dashboard')
        }
      } catch {
        localStorage.removeItem('pm_tool_auth')
      }
    }
  }, [router])

  const authenticate = (username: string, password: string): User | null => {
    const user = USERS.find(u => u.username === username)
    if (user && password === DEFAULT_PASSWORD) {
      return user
    }
    return null
  }

  const onFinish = async (values: LoginForm) => {
    setLoading(true)
    try {
      const user = authenticate(values.username, values.password)
      if (user) {
        localStorage.setItem('pm_tool_auth', JSON.stringify(user))
        window.location.href = '/dashboard'
      } else {
        alert('用户名或密码错误')
      }
    } catch {
      alert('登录失败，请重试')
    }
    setLoading(false)
  }

  if (!mounted) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#faf9f5' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <Card style={{ width: 400, border: '1px solid #e8e6dc', borderRadius: 20 }}>
            <Title level={3} style={{ textAlign: 'center', marginBottom: 8, fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>项目管理</Title>
          </Card>
        </div>
      </Layout>
    )
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#faf9f5' }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Card
          style={{
            width: 440,
            border: '1px solid #e8e6dc',
            borderRadius: 20,
            boxShadow: '0 8px 40px rgba(20, 20, 19, 0.08)',
          }}
          styles={{ body: { padding: 48 } }}
        >
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{
              width: 56,
              height: 56,
              background: 'linear-gradient(135deg, #d97757, #c9684a)',
              borderRadius: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: '0 4px 16px rgba(217, 119, 87, 0.3)',
            }}>
              <span style={{ color: '#fff', fontSize: 22, fontWeight: 700, fontFamily: "'Poppins', Arial, sans-serif" }}>PM</span>
            </div>
            <Title level={3} style={{ marginBottom: 6, fontFamily: "'Poppins', Arial, sans-serif", fontWeight: 600 }}>项目管理平台</Title>
            <Text type="secondary" style={{ fontFamily: "'Lora', Georgia, serif" }}>Harness 智能项目管理</Text>
          </div>

          <Divider style={{ margin: '28px 0', borderColor: '#e8e6dc' }} />

          <Form name="login" onFinish={onFinish} layout="vertical" size="large">
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#b0aea5' }} />}
                placeholder="用户名"
                style={{ height: 48, borderRadius: 10 }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#b0aea5' }} />}
                placeholder="密码"
                style={{ height: 48, borderRadius: 10 }}
              />
            </Form.Item>

            <Form.Item style={{ marginTop: 28 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                style={{
                  height: 48,
                  fontSize: 15,
                  fontWeight: 600,
                  fontFamily: "'Poppins', Arial, sans-serif",
                  background: 'linear-gradient(135deg, #d97757, #c9684a)',
                  border: 'none',
                  borderRadius: 10,
                  boxShadow: '0 4px 16px rgba(217, 119, 87, 0.25)',
                }}
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <Divider plain style={{ margin: '28px 0', borderColor: '#e8e6dc' }} />

          <div style={{ background: '#faf9f5', borderRadius: 14, padding: 20 }}>
            <Text type="secondary" style={{ fontSize: 12, marginBottom: 14, display: 'block', fontFamily: "'Poppins', Arial, sans-serif" }}>测试账号</Text>
            <Space orientation="vertical" style={{ width: '100%' }} size={10}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontFamily: "'Poppins', Arial, sans-serif" }}>管理员</Text>
                <code style={{ background: '#ffffff', padding: '4px 10px', borderRadius: 8, fontSize: 12, border: '1px solid #e8e6dc', fontFamily: "'Poppins', Arial, sans-serif" }}>admin / 123456</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontFamily: "'Poppins', Arial, sans-serif" }}>项目经理</Text>
                <code style={{ background: '#ffffff', padding: '4px 10px', borderRadius: 8, fontSize: 12, border: '1px solid #e8e6dc', fontFamily: "'Poppins', Arial, sans-serif" }}>manager / 123456</code>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontFamily: "'Poppins', Arial, sans-serif" }}>普通用户</Text>
                <code style={{ background: '#ffffff', padding: '4px 10px', borderRadius: 8, fontSize: 12, border: '1px solid #e8e6dc', fontFamily: "'Poppins', Arial, sans-serif" }}>user / 123456</code>
              </div>
            </Space>
          </div>
        </Card>
      </div>
    </Layout>
  )
}