'use client'

import { useState, useEffect } from 'react'
import { Sparkles, AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react'
import { Task } from '@/lib/types'
import { calculateAssigneeStats, calculateOverallStats } from '@/lib/stats-calculator'
import { TaskDistributionChart } from './charts/TaskDistributionChart'
import { PriorityChart } from './charts/PriorityChart'
import { AssigneeChart } from './charts/AssigneeChart'

interface StatsPanelProps {
  tasks: Task[]
}

interface Evaluation {
  name: string
  score: number
  level: string
  evaluation: string
  suggestions: string
}

export function StatsPanel({ tasks }: StatsPanelProps) {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const assigneeStats = calculateAssigneeStats(tasks)
  const overallStats = calculateOverallStats(tasks)

  const completedCount = tasks.filter(t => t.status === 'completed').length
  const blockedCount = tasks.filter(t => t.status === 'blocked').length
  const now = new Date()
  const overdueCount = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed').length

  const handleAISummary = async () => {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/ai-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: {
            assignees: assigneeStats,
            totalTasks: tasks.length,
            overallCompletionRate: tasks.length > 0 ? completedCount / tasks.length : 0,
          },
        }),
      })
      const data = await res.json()
      if (data.evaluations) {
        setEvaluations(data.evaluations)
      }
    } catch (err) {
      setError('AI评述生成失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-80 flex-shrink-0 space-y-4">
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-slate-600 mb-3">数据概览</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-600">
              <CheckCircle size={16} />
              <span className="text-xs">总任务</span>
            </div>
            <p className="text-2xl font-bold text-blue-700 mt-1">{tasks.length}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle size={16} />
              <span className="text-xs">完成率</span>
            </div>
            <p className="text-2xl font-bold text-green-700 mt-1">
              {tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%
            </p>
          </div>
          <div className="bg-red-50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-red-600">
              <XCircle size={16} />
              <span className="text-xs">阻塞</span>
            </div>
            <p className="text-2xl font-bold text-red-700 mt-1">{blockedCount}</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-3">
            <div className="flex items-center gap-2 text-orange-600">
              <Clock size={16} />
              <span className="text-xs">逾期</span>
            </div>
            <p className="text-2xl font-bold text-orange-700 mt-1">{overdueCount}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-slate-600 mb-3">状态分布</h3>
        <TaskDistributionChart tasks={tasks} />
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-slate-600 mb-3">优先级分布</h3>
        <PriorityChart tasks={tasks} />
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-slate-600 mb-3">负责人工作量</h3>
        <AssigneeChart tasks={tasks} />
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-slate-600">AI 成员评述</h3>
          <button
            onClick={handleAISummary}
            disabled={loading || tasks.length === 0}
            className="flex items-center gap-1 px-3 py-1.5 bg-purple-500 text-white rounded-lg text-xs hover:bg-purple-600 disabled:opacity-50"
          >
            <Sparkles size={12} />
            {loading ? '分析中...' : '生成评述'}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-500 text-sm">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {evaluations.length > 0 && (
          <div className="space-y-3">
            {evaluations.map((ev, i) => (
              <div key={i} className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">{ev.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    ev.level === '优秀' ? 'bg-green-100 text-green-700' :
                    ev.level === '良好' ? 'bg-blue-100 text-blue-700' :
                    ev.level === '一般' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {ev.level} ({ev.score}分)
                  </span>
                </div>
                <p className="text-xs text-slate-600">{ev.evaluation}</p>
                {ev.suggestions && (
                  <p className="text-xs text-slate-400 mt-1">建议: {ev.suggestions}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {evaluations.length === 0 && !loading && (
          <p className="text-sm text-slate-400 text-center py-4">点击按钮生成AI评述</p>
        )}
      </div>
    </div>
  )
}