'use client'
import { useState, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Project, CATS, STATUSES, Category } from '@/lib/types'
import ProjectCard from './ProjectCard'
import BriefPanel from './BriefPanel'
import AddProjectModal from './AddProjectModal'

interface User {
  id: string
  email: string
  profile: { display_name: string | null; avatar_url: string | null } | null
}

export default function BoardClient({
  initialProjects,
  user,
}: {
  initialProjects: Project[]
  user: User
}) {
  const supabase = useMemo(() => createClient(), [])
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const [brief, setBrief] = useState({ show: false, text: '', loading: false })
  const [showAdd, setShowAdd] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<string | null>(null)

  const filtered = filter === 'all' ? projects : projects.filter(p => p.category === filter)
  const catCounts = Object.fromEntries(
    Object.keys(CATS).map(c => [c, projects.filter(p => p.category === c).length])
  ) as Record<Category, number>
  const openCount = projects.flatMap(p => (p.tasks || []).filter(t => !t.completed)).length
  const isSearching = search.trim().length > 0

  // Search across tasks
  const searchResults: { project: Project; task: any; inNotes: boolean }[] = []
  if (isSearching) {
    const q = search.toLowerCase()
    projects.forEach(p => {
      (p.tasks || []).forEach(t => {
        const inText = t.text.toLowerCase().includes(q)
        const inNotes = (t.notes || '').toLowerCase().includes(q)
        const inTags = (t.tags || []).some((tag: string) => tag.toLowerCase().includes(q))
        if (inText || inNotes || inTags) searchResults.push({ project: p, task: t, inNotes: inNotes && !inText })
      })
    })
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    window.location.href = '/auth/login'
  }

  async function handleAddProject(data: Partial<Project>) {
    const { data: inserted, error } = await supabase
      .from('projects')
      .insert({
        owner_id: user.id,
        name: data.name,
        category: data.category || 'film',
        subtype: data.subtype || null,
        status: data.status || 'development',
        description: data.description || null,
        sort_order: projects.length,
        is_shared: false,
      })
      .select()
      .single()

    if (error || !inserted) return
    const newProject = { ...inserted, tasks: [] }
    setProjects(prev => [...prev, newProject])
    setShowAdd(false)

    // Generate AI status in background
    fetch('/api/ai-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...inserted, tasks: [] }),
    })
      .then(r => r.json())
      .then(({ status }) => {
        if (status) {
          supabase.from('projects').update({ ai_status: status }).eq('id', inserted.id)
          setProjects(prev => prev.map(p => p.id === inserted.id ? { ...p, ai_status: status } : p))
        }
      })
  }

  async function handleDeleteProject(id: string) {
    await supabase.from('projects').delete().eq('id', id)
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  const handleDrop = useCallback(async (targetId: string) => {
    if (!dragId || dragId === targetId) { setDragId(null); setDragOver(null); return }
    const from = projects.findIndex(p => p.id === dragId)
    const to = projects.findIndex(p => p.id === targetId)
    if (from < 0 || to < 0) { setDragId(null); setDragOver(null); return }
    const reordered = [...projects]
    const [moved] = reordered.splice(from, 1)
    reordered.splice(to, 0, moved)
    setProjects(reordered)
    setDragId(null); setDragOver(null)
    // Persist new sort order
    await Promise.all(reordered.map((p, i) =>
      supabase.from('projects').update({ sort_order: i }).eq('id', p.id)
    ))
  }, [dragId, projects])

  async function handleBrief() {
    setBrief({ show: true, text: '', loading: true })
    const res = await fetch('/api/brief', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projects, userName: user.profile?.display_name }),
    })
    const { brief: text } = await res.json()
    setBrief({ show: true, text, loading: false })
  }

  const G = { bg: '#f5f4f0', text: '#1a1a1a', mid: '#5a5a5a', dim: '#9a9a9a', border: 'rgba(0,0,0,0.07)', card: '#fff', inp: '#eeede9', inpB: 'rgba(0,0,0,0.09)' }

  return (
    <div style={{ background: G.bg, minHeight: '100vh', fontFamily: "'DM Sans', system-ui, sans-serif" }}>

      {/* Header */}
      <div style={{ padding: '32px 28px 0', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontFamily: "'Syne', system-ui, sans-serif", fontWeight: 800, color: G.text, letterSpacing: '-0.02em' }}>
            Studio PM
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: G.dim }}>
            {projects.length} projects · {openCount} open tasks
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {user.profile?.avatar_url && (
            <img src={user.profile.avatar_url} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
          )}
          <button onClick={handleBrief} style={{ background: '#ead6f5', border: 'none', color: '#7e3faa', padding: '9px 16px', borderRadius: 9, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            ✨ Daily Brief
          </button>
          <button onClick={() => setShowAdd(true)} style={{ background: G.text, border: 'none', color: '#fff', padding: '9px 18px', borderRadius: 9, cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: "'Syne', system-ui, sans-serif" }}>
            + Project
          </button>
          <button onClick={handleSignOut} style={{ background: 'transparent', border: `1.5px solid ${G.border}`, color: G.mid, padding: '8px 14px', borderRadius: 9, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
            Sign out
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div style={{ padding: '18px 28px 0', display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '0 0 220px' }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 13, pointerEvents: 'none', opacity: 0.4 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks & notes…"
            style={{ background: G.inp, border: `1.5px solid ${G.inpB}`, color: G.text, borderRadius: 9, fontSize: 13, fontFamily: "'DM Sans', system-ui, sans-serif", width: '100%', padding: '8px 28px 8px 32px', boxSizing: 'border-box' as const }} />
          {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: G.dim, fontSize: 14 }}>×</button>}
        </div>

        {!isSearching && [
          ['all', 'All', null, null, null],
          ...Object.entries(CATS).filter(([k]) => catCounts[k as Category] > 0).map(([k, v]) => [k, v.label, v.card, v.accent, v.emoji]),
        ].map(([k, label, bg, color, emoji]) => {
          const active = filter === k
          return (
            <button key={String(k)} onClick={() => setFilter(k as Category | 'all')} style={{
              background: active ? (k === 'all' ? 'rgba(0,0,0,0.06)' : String(bg)) : 'transparent',
              border: `1.5px solid ${active ? (k === 'all' ? 'rgba(0,0,0,0.12)' : String(color) + '55') : 'rgba(0,0,0,0.1)'}`,
              color: active ? (k === 'all' ? G.text : String(color)) : G.mid,
              padding: '6px 13px', borderRadius: 8, cursor: 'pointer',
              fontSize: 12.5, fontWeight: active ? 700 : 500,
              fontFamily: "'DM Sans', system-ui, sans-serif",
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              {emoji && <span style={{ fontSize: 12 }}>{String(emoji)}</span>}
              {String(label)}
            </button>
          )
        })}
      </div>

      {/* Board / Search results */}
      {isSearching ? (
        <SearchResults results={searchResults} query={search} />
      ) : (
        <div className="card-grid" style={{ padding: '18px 28px 56px' }}
          onDragEnd={() => { setDragId(null); setDragOver(null) }}>
          {filtered.map(p => (
            <ProjectCard key={p.id} project={p}
              onDragStart={setDragId}
              onDragOver={setDragOver}
              onDrop={handleDrop}
              dragOver={dragOver === p.id && dragId !== p.id}
            />
          ))}
        </div>
      )}

      {brief.show && (
        <BriefPanel
          text={brief.text}
          loading={brief.loading}
          onClose={() => setBrief(v => ({ ...v, show: false }))}
          onRefresh={handleBrief}
        />
      )}

      {showAdd && (
        <AddProjectModal
          onAdd={handleAddProject}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  )
}

function SearchResults({ results, query }: { results: any[]; query: string }) {
  const q = query.toLowerCase()
  function highlight(text: string) {
    if (!text) return text
    const idx = text.toLowerCase().indexOf(q)
    if (idx < 0) return <span>{text}</span>
    return <span>{text.slice(0, idx)}<mark style={{ background: 'rgba(61,111,160,0.18)', borderRadius: 2, padding: '0 1px' }}>{text.slice(idx, idx + q.length)}</mark>{text.slice(idx + q.length)}</span>
  }
  return (
    <div style={{ padding: '8px 28px 48px' }}>
      <p style={{ fontSize: 12, color: '#9a9a9a', marginBottom: 14 }}>{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</p>
      {results.length === 0 && <p style={{ fontSize: 14, color: '#9a9a9a' }}>No tasks match.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {results.map(({ project: p, task: t, inNotes }) => {
          const cat = CATS[p.category as Category]
          return (
            <a key={`${p.id}-${t.id}`} href={`/project/${p.id}`} style={{
              background: cat.card, borderRadius: 12, padding: '12px 16px',
              border: '1.5px solid transparent', display: 'block',
              boxShadow: '0 1px 6px rgba(0,0,0,0.05)',
              transition: 'all 0.15s',
            }}
              onMouseEnter={e => { e.currentTarget.style.border = `1.5px solid ${cat.accent}55`; e.currentTarget.style.boxShadow = `0 4px 18px ${cat.accent}22` }}
              onMouseLeave={e => { e.currentTarget.style.border = '1.5px solid transparent'; e.currentTarget.style.boxShadow = '0 1px 6px rgba(0,0,0,0.05)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
                <span style={{ fontSize: 13 }}>{cat.emoji}</span>
                <span style={{ fontSize: 11, color: cat.accent, fontWeight: 700 }}>{p.name}</span>
                <span style={{ fontSize: 11, color: '#9a9a9a' }}>· {t.area}</span>
              </div>
              <p style={{ margin: '0 0 4px', fontSize: 13.5, color: t.completed ? '#9a9a9a' : '#1a1a1a', textDecoration: t.completed ? 'line-through' : 'none' }}>
                {highlight(t.text)}
              </p>
              {inNotes && t.notes && <p style={{ margin: 0, fontSize: 11.5, color: '#9a9a9a', fontStyle: 'italic' }}>Note: {highlight(t.notes)}</p>}
            </a>
          )
        })}
      </div>
    </div>
  )
}
