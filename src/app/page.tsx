'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Spin } from 'antd'

export default function Home() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem('pm_tool_auth')
    if (stored) {
      try {
        const user = JSON.parse(stored)
        if (user && user.username) {
          router.push('/dashboard')
        } else {
          router.push('/login')
        }
      } catch {
        router.push('/login')
      }
    } else {
      router.push('/login')
    }
  }, [router])

  if (!mounted) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" description="跳转中..." />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <Spin size="large" description="跳转中..." />
    </div>
  )
}