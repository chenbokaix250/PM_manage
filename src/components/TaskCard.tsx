'use client'

import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripHorizontal, Edit, Trash2 } from 'lucide-react'
import { FolderOutlined, TeamOutlined } from '@ant-design/icons'
import { Task, PRIORITY_CONFIG, Project, Team } from '@/lib/types'

interface TaskCardProps {
  task: Task
  onUpdate: (id: string, updates: Partial<Task>) => void
  onDelete: (id: string) => void
  isOverlay?: boolean
  projects?: Project[]
  teams?: Team[]
}

const PRIORITY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  urgent: { bg: 'rgba(217, 119, 87, 0.1)', text: '#d97757', border: '#d97757' },
  high: { bg: 'rgba(106, 155, 204, 0.1)', text: '#6a9bcc', border: '#6a9bcc' },
  medium: { bg: 'rgba(120, 140, 93, 0.1)', text: '#788c5d', border: '#788c5d' },
  low: { bg: 'rgba(176, 174, 165, 0.1)', text: '#b0aea5', border: '#b0aea5' },
}

export function TaskCard({ task, onUpdate, onDelete, isOverlay, projects = [], teams = [] }: TaskCardProps) {
  const [showActions, setShowActions] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled: isOverlay })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const priorityConfig = PRIORITY_CONFIG[task.priority]
  const priorityColors = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed'

  const project = projects.find(p => p.id === task.projectId)
  const team = teams.find(t => t.id === task.teamId)

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdate(task.id, { title: editTitle.trim() })
    }
    setIsEditing(false)
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: '#ffffff',
        borderRadius: 12,
        padding: 14,
        marginBottom: 0,
        boxShadow: isDragging ? '0 16px 48px rgba(20, 20, 19, 0.15)' : '0 2px 6px rgba(20, 20, 19, 0.04)',
        cursor: 'pointer',
        borderLeft: `3px solid ${priorityColors.border}`,
        transition: 'all 0.2s ease',
        border: '1px solid #e8e6dc',
      }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onDoubleClick={() => !isEditing && document.dispatchEvent(new CustomEvent('openTaskDetail', { detail: task }))}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <div
          {...attributes}
          {...listeners}
          style={{
            marginTop: 2,
            color: '#b0aea5',
            cursor: 'grab',
            display: 'flex',
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = '#d97757')}
          onMouseLeave={e => (e.currentTarget.style.color = '#b0aea5')}
        >
          <GripHorizontal size={14} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {isEditing ? (
            <input
              type="text"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              style={{
                width: '100%',
                padding: '6px 10px',
                fontSize: 14,
                border: '1px solid #d97757',
                borderRadius: 8,
                outline: 'none',
                fontFamily: "'Poppins', Arial, sans-serif",
              }}
              autoFocus
            />
          ) : (
            <p
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: '#141413',
                margin: 0,
                cursor: 'pointer',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontFamily: "'Poppins', Arial, sans-serif",
              }}
              onClick={() => setIsEditing(true)}
            >
              {task.title}
            </p>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
            <span
              style={{
                fontSize: 11,
                padding: '3px 10px',
                borderRadius: 8,
                backgroundColor: priorityColors.bg,
                color: priorityColors.text,
                fontFamily: "'Poppins', Arial, sans-serif",
                fontWeight: 500,
              }}
            >
              {priorityConfig.title}
            </span>
            {task.dueDate && (
              <span
                style={{
                  fontSize: 12,
                  color: isOverdue ? '#d97757' : '#b0aea5',
                  fontFamily: "'Poppins', Arial, sans-serif",
                }}
              >
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
            {project && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#6a9bcc', fontFamily: "'Poppins', Arial, sans-serif" }}>
                <FolderOutlined style={{ fontSize: 10 }} />
                {project.name}
              </span>
            )}
            {team && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#8b5cf6' }}>
                <TeamOutlined style={{ fontSize: 10 }} />
                {team.name}
              </span>
            )}
          </div>

          <div style={{
            fontSize: 12,
            color: '#b0aea5',
            marginTop: 6,
            fontFamily: "'Lora', Georgia, serif",
          }}>
            {task.assignee}
          </div>
        </div>

        {showActions && !isEditing && !isOverlay && (
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              onClick={() => setIsEditing(true)}
              style={{
                padding: 5,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#b0aea5',
                borderRadius: 6,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = '#d97757'; e.currentTarget.style.background = 'rgba(217, 119, 87, 0.08)' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#b0aea5'; e.currentTarget.style.background = 'none' }}
            >
              <Edit size={14} />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              style={{
                padding: 5,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#b0aea5',
                borderRadius: 6,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#b0aea5'; e.currentTarget.style.background = 'none' }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}