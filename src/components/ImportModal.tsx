'use client'

import { useState } from 'react'
import { X, Upload } from 'lucide-react'
import { importData } from '@/lib/data-import'
import { Task } from '@/lib/types'

interface ImportModalProps {
  onClose: () => void
  onImport: (tasks: Partial<Task>[]) => void
}

export function ImportModal({ onClose, onImport }: ImportModalProps) {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  const handleImport = () => {
    if (!content.trim()) {
      setError('请输入或粘贴数据')
      return
    }

    const result = importData(content)
    if (result.tasks.length === 0) {
      setError('未识别到有效任务数据')
      return
    }

    onImport(result.tasks)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800">导入任务</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <p className="text-sm text-slate-500 mb-4">
          支持 JSON、CSV、Markdown 格式。自动检测格式。
        </p>

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          className="w-full h-64 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 font-mono text-sm"
          placeholder="粘贴数据内容..."
        />

        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

        <div className="mt-4 flex gap-3">
          <button
            onClick={handleImport}
            className="flex-1 btn-primary flex items-center justify-center gap-2"
          >
            <Upload size={16} />
            导入数据
          </button>
          <button onClick={onClose} className="flex-1 btn-secondary">
            取消
          </button>
        </div>

        <div className="mt-4 p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-500 mb-2">格式示例:</p>
          <div className="text-xs text-slate-600 font-mono">
            <p>JSON: [{"{"}"title": "任务1", "assignee": "张三"{"}"}]</p>
            <p>CSV: title,assignee,priority</p>
            <p>Markdown: - [ ] 任务1 | 张三</p>
          </div>
        </div>
      </div>
    </div>
  )
}