'use client'

import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { Task, STATUS_CONFIG } from '@/lib/types'

interface TaskDistributionChartProps {
  tasks: Task[]
}

export function TaskDistributionChart({ tasks }: TaskDistributionChartProps) {
  const data = Object.entries(STATUS_CONFIG).map(([status, config]) => ({
    name: config.title,
    value: tasks.filter(t => t.status === status).length,
    color: config.color,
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
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={30}
            outerRadius={60}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-2 mt-2 justify-center">
        {data.map((entry, i) => (
          <div key={i} className="flex items-center gap-1 text-xs">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-500">{entry.name} ({entry.value})</span>
          </div>
        ))}
      </div>
    </div>
  )
}