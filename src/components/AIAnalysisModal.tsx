'use client'

import { useState } from 'react'
import { X, Sparkles, Check } from 'lucide-react'
import { Task } from '@/lib/types'

interface AIAnalysisModalProps {
  onClose: () => void
  onAddTasks: (tasks: Partial<Task>[]) => void
}

export function AIAnalysisModal({ onClose, onAddTasks }: AIAnalysisModalProps) {
  const [input, setInput] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [results, setResults] = useState<Partial<Task>[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const handleAnalyze = async () => {
    if (!input.trim()) return
    setAnalyzing(true)

    try {
      const res = await fetch('/api/analyze-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      })
      const data = await res.json()
      if (data.tasks) {
        setResults(data.tasks)
        setSelected(new Set(data.tasks.map((_: any, i: number) => i)))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setAnalyzing(false)
    }
  }

  const toggleSelect = (idx: number) => {
    const newSelected = new Set(selected)
    if (newSelected.has(idx)) {
      newSelected.delete(idx)
    } else {
      newSelected.add(idx)
    }
    setSelected(newSelected)
  }

  const handleAdd = () => {
    const selectedTasks = results.filter((_, i) => selected.has(i))
    onAddTasks(selectedTasks)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="text-purple-500" size={20} />
            AI 任务分析
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-slate-500 mb-4">
          输入任务描述，AI自动提取任务信息。可以用自然语言描述多个任务。
        </p>

        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          className="w-full h-32 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-purple-500"
          placeholder="例如：本周要完成登录功能开发，张三负责，周五截止，高优先级。另外还有数据库设计工作交给李四，下周三前完成。"
        />

        <button
          onClick={handleAnalyze}
          disabled={analyzing || !input.trim()}
          className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50"
        >
          <Sparkles size={16} />
          {analyzing ? '分析中...' : '开始分析'}
        </button>

        {results.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-sm font-medium text-slate-600">识别到 {results.length} 个任务:</p>
            {results.map((task, idx) => (
              <div
                key={idx}
                onClick={() => toggleSelect(idx)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  selected.has(idx) ? 'border-purple-400 bg-purple-50' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{task.title || '未命名'}</span>
                  {selected.has(idx) && <Check size={16} className="text-purple-500" />}
                </div>
                <div className="flex gap-2 mt-1 text-xs text-slate-500">
                  {task.assignee && <span>负责人: {task.assignee}</span>}
                  {task.priority && <span>优先级: {task.priority}</span>}
                  {task.dueDate && <span>截止: {task.dueDate}</span>}
                </div>
              </div>
            ))}

            <button
              onClick={handleAdd}
              disabled={selected.size === 0}
              className="mt-4 w-full btn-primary disabled:opacity-50"
            >
              添加选中任务 ({selected.size})
            </button>
          </div>
        )}
      </div>
    </div>
  )
}