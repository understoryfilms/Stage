'use client'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const supabase = createClient()

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#f5f4f0',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{
        background: '#fff', borderRadius: 24, padding: '48px 44px',
        width: 'min(420px, 92vw)', boxShadow: '0 8px 48px rgba(0,0,0,0.08)',
        border: '1px solid rgba(0,0,0,0.06)', textAlign: 'center',
      }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🎬</div>
        <h1 style={{
          margin: '0 0 8px', fontSize: 28,
          fontFamily: "'Syne', system-ui, sans-serif",
          fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.02em',
        }}>
          Studio PM
        </h1>
        <p style={{ margin: '0 0 36px', fontSize: 14, color: '#6b6b6b', lineHeight: 1.6 }}>
          Project management for film producers.<br />
          All your projects, tasks, and deadlines — in one place.
        </p>
        <button
          onClick={signInWithGoogle}
          style={{
            width: '100%', padding: '13px 20px',
            background: '#1a1a1a', border: 'none', borderRadius: 12,
            color: '#fff', fontSize: 15, fontWeight: 600,
            fontFamily: "'DM Sans', system-ui, sans-serif",
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#333')}
          onMouseLeave={e => (e.currentTarget.style.background = '#1a1a1a')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>
        <p style={{ margin: '20px 0 0', fontSize: 11.5, color: '#9a9a9a' }}>
          Your data is private and encrypted.
        </p>
      </div>
    </div>
  )
}
