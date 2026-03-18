'use client'

export default function BriefPanel({
  text, loading, onClose, onRefresh
}: {
  text: string; loading: boolean; onClose: () => void; onRefresh: () => void
}) {
  const lines = (text || '').split('\n').map((l, i) => {
    const html = l.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    return <p key={i} style={{ margin: '4px 0', lineHeight: 1.75, fontSize: l.startsWith('**') ? 14 : 13.5 }} dangerouslySetInnerHTML={{ __html: html }} />
  })

  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 200, display: 'flex', justifyContent: 'flex-end', backdropFilter: 'blur(8px)' }}>
      <div style={{ width: 'min(420px,100vw)', height: '100vh', background: '#f5f4f0', borderLeft: '1px solid rgba(0,0,0,0.07)', padding: '28px 24px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', animation: 'slideIn 0.2s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontFamily: "'Syne', system-ui, sans-serif", fontWeight: 700 }}>✨ Daily Brief</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onRefresh} style={{ background: 'rgba(126,63,170,0.1)', border: '1.5px solid rgba(126,63,170,0.25)', color: '#7e3faa', padding: '5px 11px', borderRadius: 8, cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>Refresh</button>
            <button onClick={onClose} style={{ background: '#eeede9', border: '1.5px solid rgba(0,0,0,0.09)', color: '#5a5a5a', padding: '5px 10px', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>✕</button>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 40 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid #eeede9', borderTop: '3px solid #7e3faa', animation: 'spin 0.8s linear infinite' }} />
              <p style={{ color: '#9a9a9a', fontSize: 13, margin: 0 }}>Analyzing tasks…</p>
            </div>
          ) : lines}
        </div>
      </div>
    </div>
  )
}
