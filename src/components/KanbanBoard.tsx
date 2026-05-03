'use client'

import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core'
import { KanbanColumn } from './KanbanColumn'
import { TaskCard } from './TaskCard'
import { Task, COLUMNS, Project, Team } from '@/lib/types'

interface KanbanBoardProps {
  tasks: Task[]
  onTasksChange: (tasks: Task[]) => void
  onUpdateTask: (id: string, updates: Partial<Task>) => void
  onDeleteTask: (id: string) => void
  projects?: Project[]
  teams?: Team[]
}

export function KanbanBoard({ tasks, onTasksChange, onUpdateTask, onDeleteTask, projects = [], teams = [] }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const taskId = active.id as string
    const newStatus = over.id as Task['status']

    if (newStatus && tasks.find(t => t.id === taskId)?.status !== newStatus) {
      onUpdateTask(taskId, { status: newStatus })
    }
  }

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div style={{ display: 'flex', gap: 16, overflowX: 'auto', padding: '16px 24px', height: '100%' }}>
        {COLUMNS.map(status => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter(t => t.status === status)}
            onUpdateTask={onUpdateTask}
            onDeleteTask={onDeleteTask}
            projects={projects}
            teams={teams}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div style={{
            background: 'white',
            borderRadius: 8,
            padding: 12,
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
            opacity: 0.9,
            borderLeft: '3px solid',
            borderLeftColor: activeTask.priority === 'urgent' ? '#ef4444' : activeTask.priority === 'high' ? '#f97316' : activeTask.priority === 'medium' ? '#eab308' : '#94a3b8',
            minWidth: 280,
          }}>
            <TaskCard task={activeTask} onUpdate={onUpdateTask} onDelete={onDeleteTask} isOverlay projects={projects} teams={teams} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}