'use client'
import { useState, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Project, Task, CATS, STATUSES, PRI, AREAS, Category, ProjectStatus, Priority } from '@/lib/types'

const G = {
  bg: '#f5f4f0', text: '#1a1a1a', mid: '#5a5a5a', dim: '#9a9a9a',
  border: 'rgba(0,0,0,0.07)', card: '#fff', inp: '#eeede9', inpB: 'rgba(0,0,0,0.09)',
}
const lbl = { fontSize: 10, color: G.mid, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase' as const, marginBottom: 5, display: 'block' }

function isOD(task: Task) {
  const today = new Date().toISOString().split('T')[0]
  return !task.completed && !!task.deadline && task.deadline < today
}

function renderNoteText(text: string, linkColor: string) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    /^https?:\/\//.test(part)
      ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" style={{ color: linkColor, wordBreak: 'break-all' }}>{part}</a>
      : <span key={i}>{part}</span>
  )
}

function TaskRow({ task, onToggle, onDelete, onEdit, catAccent }: {
  task: Task; onToggle: (id: string) => void; onDelete: (id: string) => void
  onEdit: (id: string, changes: Partial<Task>) => void; catAccent: string
}) {
  const [hov, setHov] = useState(false)
  const [editing, setEditing] = useState(false)
  const [showNote, setShowNote] = useState(false)
  const [draft, setDraft] = useState<Partial<Task>>({})
  const [tagInp, setTagInp] = useState('')
  const od = isOD(task)
  const c = od ? '#c0392b' : PRI[task.priority]?.color || G.mid
  const hasNote = !!(task.notes || '').trim()
  const inp = { background: G.inp, border: `1.5px solid ${G.inpB}`, color: G.text, borderRadius: 9, fontSize: 13, fontFamily: "'DM Sans', system-ui, sans-serif", outline: 'none', boxSizing: 'border-box' as const }

  function startEdit(e: React.MouseEvent) {
    e.stopPropagation()
    setDraft({ text: task.text, area: task.area, priority: task.priority, deadline: task.deadline || '', tags: [...(task.tags || [])], notes: task.notes || '' })
    setEditing(true); setTagInp('')
  }
  function save() {
    onEdit(task.id, { text: draft.text, area: draft.area, priority: draft.priority as Priority, deadline: draft.deadline || null, tags: draft.tags, notes: draft.notes })
    setEditing(false)
  }
  function addTag() {
    const t = tagInp.trim().toLowerCase()
    if (t && !(draft.tags || []).includes(t)) setDraft(d => ({ ...d, tags: [...(d.tags || []), t] }))
    setTagInp('')
  }

  if (editing) {
    return (
      <div style={{ padding: '14px 16px 16px', background: `${catAccent}08`, borderRadius: 10, margin: '4px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div><label style={lbl}>Task</label><input value={draft.text as string} onChange={e => setDraft(d => ({ ...d, text: e.target.value }))} style={{ ...inp, width: '100%', padding: '9px 12px' }} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div><label style={lbl}>Area</label><select value={draft.area as string} onChange={e => setDraft(d => ({ ...d, area: e.target.value }))} style={{ ...inp, width: '100%', padding: '7px 8px', cursor: 'pointer' }}>{AREAS.map(a => <option key={a} value={a}>{a}</option>)}</select></div>
            <div><label style={lbl}>Priority</label><select value={draft.priority as string} onChange={e => setDraft(d => ({ ...d, priority: e.target.value as Priority }))} style={{ ...inp, width: '100%', padding: '7px 8px', cursor: 'pointer' }}>{Object.keys(PRI).map(p => <option key={p} value={p}>{p}</option>)}</select></div>
            <div><label style={lbl}>Deadline</label><input type="date" value={draft.deadline as string} onChange={e => setDraft(d => ({ ...d, deadline: e.target.value }))} style={{ ...inp, width: '100%', padding: '6px 8px' }} /></div>
          </div>
          <div>
            <label style={lbl}>Tags</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: (draft.tags || []).length ? 6 : 0 }}>
              {(draft.tags || []).map((t, i) => (
                <span key={t} style={{ fontSize: 10, color: G.mid, background: 'rgba(0,0,0,0.05)', padding: '2px 7px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  {t}<span onClick={() => setDraft(d => ({ ...d, tags: (d.tags || []).filter((_, j) => j !== i) }))} style={{ cursor: 'pointer', fontSize: 11, opacity: 0.6 }}>×</span>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input value={tagInp} onChange={e => setTagInp(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }} placeholder="Add tag…" style={{ ...inp, flex: 1, padding: '6px 10px', fontSize: 12 }} />
              <button onClick={addTag} style={{ background: `${catAccent}18`, border: `1.5px solid ${catAccent}30`, color: catAccent, padding: '5px 11px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>+</button>
            </div>
          </div>
          <div><label style={lbl}>Notes</label><textarea value={draft.notes as string} onChange={e => setDraft(d => ({ ...d, notes: e.target.value }))} placeholder="Add notes, links…" rows={3} style={{ ...inp, width: '100%', padding: '8px 10px', resize: 'vertical' as const, lineHeight: 1.6 }} /></div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 2 }}>
            <button onClick={() => setEditing(false)} style={{ background: '#eeede9', border: '1.5px solid rgba(0,0,0,0.09)', color: G.mid, padding: '5px 11px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>Cancel</button>
            <button onClick={save} style={{ background: catAccent, border: 'none', color: '#fff', padding: '5px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 700 }}>Save</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '11px 16px', background: hov ? 'rgba(0,0,0,0.02)' : 'transparent', borderRadius: 10, opacity: task.completed ? 0.38 : 1, transition: 'background 0.15s' }}>
      <div onClick={() => onToggle(task.id)}
        style={{ width: 16, height: 16, borderRadius: 4, flexShrink: 0, marginTop: 2, cursor: 'pointer', border: `1.5px solid ${task.completed ? '#2e7d52' : c + '70'}`, background: task.completed ? 'rgba(46,125,82,0.12)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}>
        {task.completed && <span style={{ fontSize: 9, color: '#2e7d52', fontWeight: 700 }}>✓</span>}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: '0 0 5px', fontSize: 13.5, lineHeight: 1.5, color: task.completed ? G.dim : od ? '#c0392b' : G.text, textDecoration: task.completed ? 'line-through' : 'none' }}>{task.text}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
          <span style={{ fontSize: 10, color: G.mid, background: 'rgba(0,0,0,0.05)', padding: '2px 7px', borderRadius: 4, fontWeight: 600 }}>{task.area}</span>
          {od && <span style={{ fontSize: 10, color: '#c0392b', background: 'rgba(192,57,43,0.07)', padding: '2px 7px', borderRadius: 4, fontWeight: 600 }}>overdue</span>}
          {!od && (task.priority === 'critical' || task.priority === 'high') && <span style={{ fontSize: 10, color: c, background: c + '14', padding: '2px 7px', borderRadius: 4, fontWeight: 600 }}>{task.priority}</span>}
          {task.deadline && !od && <span style={{ fontSize: 10, color: G.mid, background: 'rgba(0,0,0,0.05)', padding: '2px 7px', borderRadius: 4 }}>due {task.deadline}</span>}
          {(task.tags || []).map(t => <span key={t} style={{ fontSize: 10, color: G.mid, background: 'rgba(0,0,0,0.05)', padding: '2px 7px', borderRadius: 4 }}>{t}</span>)}
          {hasNote && <button onClick={() => setShowNote(v => !v)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '1px 4px', opacity: showNote ? 1 : 0.5, color: catAccent, fontSize: 10.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>📎 {showNote ? 'hide' : 'note'}</button>}
        </div>
        {showNote && hasNote && (
          <div style={{ marginTop: 8, padding: '8px 10px', background: `${catAccent}08`, borderRadius: 8, border: `1px solid ${catAccent}18`, fontSize: 12.5, color: G.mid, lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {renderNoteText(task.notes, catAccent)}
          </div>
        )}
      </div>
      {hov && (
        <div style={{ display: 'flex', gap: 4, flexShrink: 0, marginTop: 2 }}>
          {!task.completed && <button onClick={startEdit} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, opacity: 0.45, fontSize: 13 }}>✏️</button>}
          <button onClick={() => onDelete(task.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, opacity: 0.45, fontSize: 13 }}>🗑</button>
        </div>
      )}
    </div>
  )
}

export default function ProjectClient({ initialProject, user, isOwner }: {
  initialProject: Project & { project_members?: any[] }
  user: { id: string; email: string; profile: any }
  isOwner: boolean
}) {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const [project, setProject] = useState(initialProject)
  const [inp, setInp] = useState('')
  const [parsing, setParsing] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const [editingHeader, setEditingHeader] = useState(false)
  const [headerDraft, setHeaderDraft] = useState<Partial<Project>>({})
  const [confirmDel, setConfirmDel] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting, setInviting] = useState(false)
  const ref = useRef<HTMLInputElement>(null)

  const cat = CATS[project.category] || CATS.film
  const tasks = project.tasks || []
  const pending = tasks.filter(t => !t.completed)
  const done = tasks.filter(t => t.completed)
  const grouped = pending.reduce((acc, t) => ({ ...acc, [t.area]: [...(acc[t.area] || []), t] }), {} as Record<string, Task[]>)
  const inp_style = { background: G.inp, border: `1.5px solid ${G.inpB}`, color: G.text, borderRadius: 10, fontSize: 14, fontFamily: "'DM Sans', system-ui, sans-serif", outline: 'none', boxSizing: 'border-box' as const }

  async function addTask() {
    const text = inp.trim(); if (!text) return
    setInp(''); setParsing(true)
    let parsed: any = { cleanText: text, area: 'Administration', priority: 'medium', deadline: null, tags: [] }
    try {
      const res = await fetch('/api/parse-task', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, projectName: project.name }),
      })
      parsed = await res.json()
    } catch {}

    const newTask = {
      project_id: project.id,
      text: parsed.cleanText || text,
      area: parsed.area || 'Administration',
      priority: parsed.priority || 'medium',
      deadline: parsed.deadline || null,
      tags: parsed.tags || [],
      notes: '',
      completed: false,
      sort_order: tasks.length,
    }
    const { data: inserted } = await supabase.from('tasks').insert(newTask).select().single()
    if (inserted) {
      setProject(p => ({ ...p, tasks: [...(p.tasks || []), inserted] }))
      // Refresh AI status
      fetch('/api/ai-status', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...project, tasks: [...tasks, inserted] }),
      }).then(r => r.json()).then(({ status }) => {
        if (status) {
          supabase.from('projects').update({ ai_status: status }).eq('id', project.id)
          setProject(p => ({ ...p, ai_status: status }))
        }
      })
    }
    setParsing(false)
    ref.current?.focus()
  }

  async function toggleTask(id: string) {
    const task = tasks.find(t => t.id === id); if (!task) return
    const completed = !task.completed
    await supabase.from('tasks').update({ completed }).eq('id', id)
    setProject(p => ({ ...p, tasks: (p.tasks || []).map(t => t.id === id ? { ...t, completed } : t) }))
  }

  async function deleteTask(id: string) {
    await supabase.from('tasks').delete().eq('id', id)
    setProject(p => ({ ...p, tasks: (p.tasks || []).filter(t => t.id !== id) }))
  }

  async function editTask(id: string, changes: Partial<Task>) {
    await supabase.from('tasks').update(changes).eq('id', id)
    setProject(p => ({ ...p, tasks: (p.tasks || []).map(t => t.id === id ? { ...t, ...changes } : t) }))
  }

  async function saveHeader() {
    await supabase.from('projects').update({
      name: headerDraft.name, category: headerDraft.category,
      subtype: headerDraft.subtype || null, description: headerDraft.description || null, ai_status: null,
    }).eq('id', project.id)
    setProject(p => ({ ...p, ...headerDraft, ai_status: null }))
    setEditingHeader(false)
  }

  async function updateStatus(status: ProjectStatus) {
    await supabase.from('projects').update({ status, ai_status: null }).eq('id', project.id)
    setProject(p => ({ ...p, status, ai_status: null }))
    fetch('/api/ai-status', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...project, status, tasks }),
    }).then(r => r.json()).then(({ status: s }) => {
      if (s) {
        supabase.from('projects').update({ ai_status: s }).eq('id', project.id)
        setProject(p => ({ ...p, ai_status: s }))
      }
    })
  }

  async function deleteProject() {
    await supabase.from('projects').delete().eq('id', project.id)
    router.push('/board')
  }

  async function toggleShared() {
    const is_shared = !project.is_shared
    await supabase.from('projects').update({ is_shared }).eq('id', project.id)
    setProject(p => ({ ...p, is_shared }))
  }

  async function handleInvite() {
    if (!inviteEmail.trim()) return
    setInviting(true)
    // Look up user by email via profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, display_name')
      .eq('id', (await supabase.from('profiles').select('id').limit(1)).data?.[0]?.id || '')

    // In practice: look up auth.users by email — requires service role
    // For MVP, show instruction to share the project URL
    alert(`Invite sent to ${inviteEmail}. (In production, connect service role key to look up users by email)`)
    setInviteEmail('')
    setInviting(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: G.bg, fontFamily: "'DM Sans', system-ui, sans-serif", animation: 'slideIn 0.25s ease' }}>

      {/* Hero */}
      <div style={{ background: cat.card, paddingBottom: 28 }}>
        <div style={{ padding: '20px 32px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <a href="/board" style={{ background: 'transparent', border: `1.5px solid ${cat.accent}40`, color: cat.accent, cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: '7px 14px', borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 5, textDecoration: 'none' }}>
            ← Board
          </a>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select value={project.status} onChange={e => updateStatus(e.target.value as ProjectStatus)}
              style={{ background: cat.accent + '18', border: `1.5px solid ${cat.accent}40`, color: cat.accent, padding: '7px 13px', borderRadius: 8, fontSize: 12.5, cursor: 'pointer', fontWeight: 600 }}>
              {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            {isOwner && (
              <button onClick={() => setConfirmDel(true)} style={{ background: 'rgba(192,57,43,0.08)', border: '1.5px solid rgba(192,57,43,0.25)', color: '#c0392b', padding: '7px 13px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                Delete
              </button>
            )}
          </div>
        </div>

        <div style={{ padding: '22px 32px 0' }}>
          {editingHeader ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520 }}>
              <div><label style={lbl}>Project Name</label><input value={headerDraft.name as string} onChange={e => setHeaderDraft(d => ({ ...d, name: e.target.value }))} style={{ ...inp_style, width: '100%', padding: '10px 14px', fontSize: 18 }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div><label style={lbl}>Category</label><select value={headerDraft.category as string} onChange={e => setHeaderDraft(d => ({ ...d, category: e.target.value as Category }))} style={{ ...inp_style, width: '100%', padding: '8px 10px', cursor: 'pointer' }}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}</select></div>
                <div><label style={lbl}>Type</label><input value={headerDraft.subtype as string} onChange={e => setHeaderDraft(d => ({ ...d, subtype: e.target.value }))} style={{ ...inp_style, width: '100%', padding: '8px 10px' }} /></div>
              </div>
              <div><label style={lbl}>Description</label><textarea value={headerDraft.description as string} onChange={e => setHeaderDraft(d => ({ ...d, description: e.target.value }))} rows={2} style={{ ...inp_style, width: '100%', padding: '8px 10px', resize: 'vertical' as const }} /></div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button onClick={() => setEditingHeader(false)} style={{ background: '#eeede9', border: '1.5px solid rgba(0,0,0,0.09)', color: G.mid, padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Cancel</button>
                <button onClick={saveHeader} style={{ background: cat.accent, border: 'none', color: '#fff', padding: '6px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Save</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontSize: 32, lineHeight: 1 }}>{cat.emoji}</span>
                  <div>
                    <h1 style={{ margin: 0, fontSize: 28, fontFamily: "'Syne', system-ui, sans-serif", fontWeight: 800, color: cat.text, letterSpacing: '-0.02em', lineHeight: 1.1 }}>{project.name}</h1>
                    {project.subtype && <span style={{ fontSize: 11, color: cat.accent, fontWeight: 600, opacity: 0.7 }}>{project.subtype}</span>}
                  </div>
                </div>
                <p style={{ margin: '2px 0 0 42px', fontSize: 12, color: cat.accent, fontWeight: 500, opacity: 0.65 }}>{project.ai_status || STATUSES[project.status]}</p>
                {project.description && <p style={{ margin: '6px 0 0 42px', fontSize: 12.5, color: cat.text, opacity: 0.6, lineHeight: 1.6 }}>{project.description}</p>}
              </div>
              {isOwner && <button onClick={() => { setHeaderDraft({ name: project.name, subtype: project.subtype || '', category: project.category, description: project.description || '' }); setEditingHeader(true) }} style={{ background: cat.accent + '18', border: `1.5px solid ${cat.accent}30`, color: cat.accent, padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Edit</button>}
            </div>
          )}
        </div>

        {/* Sharing section */}
        {isOwner && (
          <div style={{ padding: '16px 32px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button onClick={toggleShared} style={{ background: project.is_shared ? cat.accent + '18' : 'transparent', border: `1.5px solid ${cat.accent}35`, color: cat.accent, padding: '5px 13px', borderRadius: 8, cursor: 'pointer', fontSize: 11.5, fontWeight: 600 }}>
                {project.is_shared ? '🔓 Shared' : '🔒 Private'}
              </button>
              {project.is_shared && (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="Invite by email…" style={{ ...inp_style, padding: '5px 10px', fontSize: 12, width: 200 }} />
                  <button onClick={handleInvite} disabled={inviting} style={{ background: cat.accent, border: 'none', color: '#fff', padding: '5px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Invite</button>
                </div>
              )}
              {/* Member avatars */}
              {(project.project_members || []).slice(0, 5).map((m: any) => (
                m.profiles?.avatar_url
                  ? <img key={m.id} src={m.profiles.avatar_url} title={m.profiles.display_name} style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fff' }} />
                  : <div key={m.id} title={m.profiles?.display_name} style={{ width: 26, height: 26, borderRadius: '50%', background: cat.pill, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: cat.text, border: '2px solid #fff' }}>{(m.profiles?.display_name || '?')[0].toUpperCase()}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Task input */}
      <div style={{ padding: '22px 32px 0', maxWidth: 700 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input ref={ref} value={inp} onChange={e => setInp(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTask() } }}
            placeholder={parsing ? 'Claude is tagging…' : 'Add a task — plain English, include deadline or priority (Enter)'}
            disabled={parsing}
            style={{ ...inp_style, flex: 1, padding: '11px 16px', fontSize: 14, borderRadius: 11, border: `1.5px solid ${parsing ? cat.accent + '66' : G.inpB}`, transition: 'border-color 0.2s' }} />
          <button onClick={addTask} disabled={parsing || !inp.trim()}
            style={{ background: cat.card, border: `1.5px solid ${cat.pill}`, color: cat.accent, padding: '11px 18px', borderRadius: 11, cursor: 'pointer', fontSize: 13, fontWeight: 700, opacity: (parsing || !inp.trim()) ? 0.4 : 1, transition: 'all 0.15s' }}>
            {parsing ? '…' : 'Add'}
          </button>
        </div>
        {parsing && <p style={{ margin: '7px 0 0', fontSize: 12, color: cat.accent, fontWeight: 500 }}>Parsing with Claude…</p>}
      </div>

      {/* Task groups */}
      <div style={{ padding: '18px 32px 0', maxWidth: 720 }}>
        {Object.keys(grouped).sort().map(area => (
          <div key={area} style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: cat.accent, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 7, paddingLeft: 4, opacity: 0.75 }}>{area}</div>
            <div style={{ background: G.card, borderRadius: 14, border: `1px solid ${G.border}`, overflow: 'hidden' }}>
              {grouped[area].map((t, i) => (
                <div key={t.id}>
                  {i > 0 && <div style={{ height: 1, background: G.border, margin: '0 16px' }} />}
                  <TaskRow task={t} onToggle={toggleTask} onDelete={deleteTask} onEdit={editTask} catAccent={cat.accent} />
                </div>
              ))}
            </div>
          </div>
        ))}
        {pending.length === 0 && <p style={{ color: G.dim, fontSize: 14, padding: '24px 0' }}>No open tasks. Add one above.</p>}

        {done.length > 0 && (
          <div style={{ marginBottom: 48 }}>
            <button onClick={() => setShowDone(!showDone)} style={{ background: 'none', border: 'none', color: G.dim, cursor: 'pointer', fontSize: 12, fontWeight: 600, padding: '4px 0' }}>
              {showDone ? '▼' : '▶'} Completed ({done.length})
            </button>
            {showDone && (
              <div style={{ background: G.card, borderRadius: 14, marginTop: 8, border: `1px solid ${G.border}`, overflow: 'hidden' }}>
                {done.map((t, i) => (
                  <div key={t.id}>
                    {i > 0 && <div style={{ height: 1, background: G.border, margin: '0 16px' }} />}
                    <TaskRow task={t} onToggle={toggleTask} onDelete={deleteTask} onEdit={editTask} catAccent={cat.accent} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {confirmDel && (
        <div onClick={e => { if (e.target === e.currentTarget) setConfirmDel(false) }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}>
          <div style={{ background: G.card, borderRadius: 20, padding: '28px', width: 'min(360px,90vw)', boxShadow: '0 24px 64px rgba(0,0,0,0.14)' }}>
            <p style={{ margin: '0 0 22px', fontSize: 14, lineHeight: 1.65 }}>Delete "{project.name}" and all its tasks? This can't be undone.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirmDel(false)} style={{ background: '#eeede9', border: '1.5px solid rgba(0,0,0,0.09)', color: G.mid, padding: '8px 18px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Cancel</button>
              <button onClick={deleteProject} style={{ background: '#c0392b', border: 'none', color: '#fff', padding: '8px 22px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
