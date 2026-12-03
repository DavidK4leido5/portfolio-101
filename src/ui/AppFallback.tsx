import type { CSSProperties } from 'react'
import { contact, profile } from '../content/portfolio'

const ACCENT = '#97f1f7'
const INK = '#e8e8f0'
const MONO = 'ui-monospace, Consolas, monospace'

const reloadButton: CSSProperties = {
  padding: '12px 24px',
  fontFamily: MONO,
  fontSize: 11,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: '#0a0a12',
  background: ACCENT,
  border: 0,
  borderRadius: 999,
  cursor: 'pointer',
}

const mailLink: CSSProperties = {
  padding: '12px 24px',
  fontFamily: MONO,
  fontSize: 11,
  letterSpacing: '0.08em',
  color: 'rgba(232, 232, 240, 0.72)',
  border: '1px solid rgba(232, 232, 240, 0.22)',
  borderRadius: 999,
  textDecoration: 'none',
}

/**
 * The last boundary has no subtree left to keep alive, so this is a plain page:
 * who you were looking at, one line on what broke, and two ways to carry on.
 */
export function AppFallback() {
  return (
    <main
      style={{
        display: 'grid',
        placeItems: 'center',
        minHeight: '100vh',
        padding: 24,
        background: '#020204',
        backgroundImage:
          'radial-gradient(ellipse at 50% 38%, #0a0a18 0%, #020204 58%, #000 100%)',
        color: INK,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        textAlign: 'center',
      }}
    >
      <div style={{ display: 'grid', justifyItems: 'center', gap: 12, maxWidth: 520 }}>
        <h1
          style={{
            margin: 0,
            fontSize: 'clamp(1.8rem, 5vw, 2.6rem)',
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
          }}
        >
          {profile.fullName}
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: '0.9rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'rgba(232, 232, 240, 0.68)',
          }}
        >
          {profile.title}
        </p>
        <p
          style={{
            margin: '6px 0 0',
            fontFamily: MONO,
            fontSize: 12,
            lineHeight: 1.8,
            color: 'rgba(232, 232, 240, 0.58)',
          }}
        >
          Something went wrong while loading the interactive page.
        </p>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 12,
            marginTop: 12,
          }}
        >
          <button type="button" onClick={() => location.reload()} style={reloadButton}>
            Reload
          </button>
          <a href={`mailto:${contact.email}`} style={mailLink}>
            {contact.email}
          </a>
        </div>
      </div>
    </main>
  )
}
