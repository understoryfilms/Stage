'use client'
import { useState } from 'react'
import { Project, CATS, STATUSES, Category, ProjectStatus } from '@/lib/types'

export default function AddProjectModal({
  onAdd, onClose
}: {
  onAdd: (data: Partial<Project>) => void
  onClose: () => void
}) {
  const [f, setF] = useState<{ name: string; category: Category; subtype: string; status: ProjectStatus; description: string }>({
    name: '', category: 'film', subtype: '', status: 'development', description: ''
  })
  const cat = CATS[f.category]
  const inp = { background: '#eeede9', border: '1.5px solid rgba(0,0,0,0.09)', color: '#1a1a1a', borderRadius: 10, fontSize: 14, fontFamily: "'DM Sans', system-ui, sans-serif", padding: '10px 14px', width: '100%', outline: 'none', boxSizing: 'border-box' as const }

  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(8px)' }}>
      <div style={{ background: '#fff', borderRadius: 24, padding: '28px', width: 'min(420px,96vw)', boxSizing: 'border-box', boxShadow: '0 24px 64px rgba(0,0,0,0.12)', border: '1px solid rgba(0,0,0,0.06)', animation: 'fadeUp 0.2s ease' }}>
        <h2 style={{ margin: '0 0 22px', fontFamily: "'Syne', system-ui, sans-serif", fontSize: 22, fontWeight: 800, color: '#1a1a1a' }}>New Project</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 10, color: '#5a5a5a', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5, display: 'block' }}>Name</label>
            <input style={inp} value={f.name} onChange={e => setF(v => ({ ...v, name: e.target.value }))} placeholder="Project name" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 10, color: '#5a5a5a', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5, display: 'block' }}>Category</label>
              <select style={{ ...inp, cursor: 'pointer' }} value={f.category} onChange={e => setF(v => ({ ...v, category: e.target.value as Category }))}>
                {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 10, color: '#5a5a5a', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5, display: 'block' }}>Status</label>
              <select style={{ ...inp, cursor: 'pointer' }} value={f.status} onChange={e => setF(v => ({ ...v, status: e.target.value as ProjectStatus }))}>
                {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize: 10, color: '#5a5a5a', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5, display: 'block' }}>Type</label>
            <input style={inp} value={f.subtype} onChange={e => setF(v => ({ ...v, subtype: e.target.value }))} placeholder="Feature Doc, Narrative, Platform…" />
          </div>
          <div>
            <label style={{ fontSize: 10, color: '#5a5a5a', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5, display: 'block' }}>Description</label>
            <textarea style={{ ...inp, resize: 'vertical' as const }} value={f.description} onChange={e => setF(v => ({ ...v, description: e.target.value }))} rows={2} placeholder="Brief description…" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 22, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ background: '#eeede9', border: '1.5px solid rgba(0,0,0,0.09)', color: '#5a5a5a', padding: '9px 18px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Cancel</button>
          <button
            onClick={() => { if (!f.name.trim()) return; onAdd(f) }}
            style={{ background: cat.accent, border: 'none', color: '#fff', padding: '9px 22px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
            Create Project
          </button>
        </div>
      </div>
    </div>
  )
}
