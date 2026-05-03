'use client'

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts'
import { Task, PRIORITY_CONFIG, Priority } from '@/lib/types'

interface PriorityChartProps {
  tasks: Task[]
}

const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low']

export function PriorityChart({ tasks }: PriorityChartProps) {
  const data = PRIORITY_ORDER.map(priority => ({
    name: PRIORITY_CONFIG[priority].title,
    value: tasks.filter(t => t.priority === priority).length,
    color: PRIORITY_CONFIG[priority].color,
  })).filter(d => d.value > 0)

  if (data.length === 0) {
    return (
      <div className="h-40 flex items-center justify-center text-slate-400 text-sm">
        暂无数据
      </div>
    )
  }

  return (
    <div className="h-40">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" width={30} tick={{ fontSize: 12 }} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}