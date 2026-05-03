'use client'

import { useState } from 'react'
import { X, Download, Check } from 'lucide-react'
import { Task } from '@/lib/types'
import { exportToJSON, exportToCSV, exportToMarkdown } from '@/lib/data-export'

interface ExportModalProps {
  tasks: Task[]
  onClose: () => void
}

type ExportFormat = 'json' | 'csv' | 'markdown'

export function ExportModal({ tasks, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('json')
  const [copied, setCopied] = useState(false)

  const getExportData = () => {
    switch (format) {
      case 'json':
        return exportToJSON(tasks)
      case 'csv':
        return exportToCSV(tasks)
      case 'markdown':
        return exportToMarkdown(tasks)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(getExportData())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const data = getExportData()
    const blob = new Blob([data], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tasks.${format === 'json' ? 'json' : format === 'csv' ? 'csv' : 'md'}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800">导出任务</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {(['json', 'csv', 'markdown'] as ExportFormat[]).map(f => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                format === f ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>

        <textarea
          readOnly
          value={getExportData()}
          className="w-full h-64 px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 font-mono text-sm"
        />

        <div className="mt-4 flex gap-3">
          <button
            onClick={handleCopy}
            className="flex-1 btn-secondary flex items-center justify-center gap-2"
          >
            {copied ? <Check size={16} /> : <Download size={16} />}
            {copied ? '已复制' : '复制内容'}
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 btn-primary flex items-center justify-center gap-2"
          >
            <Download size={16} />
            下载文件
          </button>
        </div>
      </div>
    </div>
  )
}