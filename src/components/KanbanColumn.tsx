'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { TaskCard } from './TaskCard'
import { Task, TaskStatus, STATUS_CONFIG, Project, Team } from '@/lib/types'

interface KanbanColumnProps {
  status: TaskStatus
  tasks: Task[]
  onUpdateTask: (id: string, updates: Partial<Task>) => void
  onDeleteTask: (id: string) => void
  projects?: Project[]
  teams?: Team[]
}

export function KanbanColumn({ status, tasks, onUpdateTask, onDeleteTask, projects = [], teams = [] }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const config = STATUS_CONFIG[status]

  return (
    <div
      ref={setNodeRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        background: isOver ? 'rgba(217, 119, 87, 0.04)' : 'linear-gradient(180deg, #faf9f5 0%, #f5f4ef 100%)',
        borderRadius: 16,
        minHeight: 520,
        width: 296,
        flexShrink: 0,
        border: '1px solid #e8e6dc',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 18px',
        borderBottom: '1px solid #e8e6dc',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: config.color,
              boxShadow: `0 0 8px ${config.color}40`,
            }}
          />
          <span style={{ fontWeight: 600, color: '#141413', fontFamily: "'Poppins', Arial, sans-serif", fontSize: 14 }}>{config.title}</span>
        </div>
        <span style={{
          fontSize: 13,
          color: '#b0aea5',
          fontFamily: "'Poppins', Arial, sans-serif",
          fontWeight: 600,
          background: '#faf9f5',
          padding: '2px 10px',
          borderRadius: 8,
          border: '1px solid #e8e6dc'
        }}>{tasks.length}</span>
      </div>

      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div style={{
          flex: 1,
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          overflowY: 'auto',
        }}>
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onUpdate={onUpdateTask}
              onDelete={onDeleteTask}
              projects={projects}
              teams={teams}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}