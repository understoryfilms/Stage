'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Project, CATS, STATUSES, PRI } from '@/lib/types'

function isOD(task: any) {
  const today = new Date().toISOString().split('T')[0]
  return !task.completed && task.deadline && task.deadline < today
}

function getHot(project: Project) {
  const tasks = project.tasks || []
  const pending = tasks.filter(t => !t.completed)
  const od = pending.filter(isOD)
  const crit = pending.filter(t => t.priority === 'critical' && !isOD(t))
  const high = pending.filter(t => t.priority === 'high' && !isOD(t))
  return [...od, ...crit, ...high].slice(0, 2)
}

export default function ProjectCard({
  project,
  onDragStart,
  onDragOver,
  onDrop,
  dragOver,
}: {
  project: Project
  onDragStart: (id: string) => void
  onDragOver: (id: string) => void
  onDrop: (id: string) => void
  dragOver: boolean
}) {
  const [hov, setHov] = useState(false)
  const router = useRouter()
  const cat = CATS[project.category] || CATS.film
  const hot = getHot(project)
  const hasOD = (project.tasks || []).some(isOD)
  const pending = (project.tasks || []).filter(t => !t.completed).length

  return (
    <div
      draggable
      onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; onDragStart(project.id) }}
      onDragOver={e => { e.preventDefault(); onDragOver(project.id) }}
      onDrop={e => { e.preventDefault(); onDrop(project.id) }}
      onClick={() => router.push(`/project/${project.id}`)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: cat.card,
        borderRadius: 18,
        padding: '22px 22px 18px',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        transform: hov ? 'translateY(-3px)' : dragOver ? 'translateX(4px) scale(0.98)' : 'none',
        boxShadow: hov
          ? `0 12px 36px ${cat.accent}30, 0 2px 8px rgba(0,0,0,0.06)`
          : '0 2px 12px rgba(0,0,0,0.05)',
        border: `1.5px solid ${dragOver ? cat.accent : hov ? cat.accent + '55' : 'transparent'}`,
        opacity: dragOver ? 0.75 : 1,
        animation: 'fadeUp 0.3s ease both',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 26, lineHeight: 1 }}>{cat.emoji}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {hasOD && (
            <span style={{ fontSize: 9.5, color: '#c0392b', background: 'rgba(192,57,43,0.1)', padding: '2px 7px', borderRadius: 4, fontWeight: 700, letterSpacing: '0.04em' }}>OVERDUE</span>
          )}
          <span style={{ fontSize: 10, color: cat.text, background: cat.accent + '18', padding: '2px 7px', borderRadius: 4, fontWeight: 600, opacity: 0.8 }}>
            {cat.label}
          </span>
        </div>
      </div>

      <h2 style={{ margin: '0 0 4px', fontSize: 19, fontFamily: "'Syne', system-ui, sans-serif", fontWeight: 700, color: cat.text, lineHeight: 1.2, letterSpacing: '-0.01em' }}>
        {project.name}
      </h2>

      <p style={{ margin: '0 0 14px', fontSize: 11.5, color: cat.accent, fontWeight: 500, opacity: 0.75, minHeight: 16 }}>
        {project.ai_status || STATUSES[project.status] || project.status}
      </p>

      {hot.length > 0 && (
        <div style={{ borderTop: `1px solid ${cat.accent}25`, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 7 }}>
          {hot.map(t => {
            const od = isOD(t)
            const c = od ? '#c0392b' : PRI[t.priority]?.color || '#6b7280'
            return (
              <div key={t.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: c, flexShrink: 0, marginTop: 5 }} />
                <span style={{ fontSize: 12, color: od ? '#c0392b' : cat.text, lineHeight: 1.4, flex: 1, opacity: 0.8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const, overflow: 'hidden' }}>
                  {t.text}
                </span>
                {t.deadline && <span style={{ fontSize: 10, color: od ? '#c0392b' : cat.accent, flexShrink: 0, marginTop: 1, opacity: 0.7 }}>{t.deadline.slice(5)}</span>}
              </div>
            )
          })}
        </div>
      )}

      <div style={{ marginTop: hot.length ? 12 : 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: cat.accent, fontWeight: 500, opacity: 0.65 }}>
          {pending ? `${pending} open` : '✓ all done'}
        </span>
        <span style={{ fontSize: 14, color: hov ? cat.accent : cat.accent + '55', transition: 'color 0.2s', fontWeight: 600 }}>→</span>
      </div>
    </div>
  )
}
