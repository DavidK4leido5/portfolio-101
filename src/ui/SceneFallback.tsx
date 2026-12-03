import type { CSSProperties } from 'react'
import { profile } from '../content/portfolio'

export type SceneFallbackProps = {
  /** Given, the dead stage offers a way past it instead of dead-ending. */
  onContinue?: () => void
}

// Matches --accent and the page ink in global.css. Inlined on purpose: this may
// be what is left when the stylesheet is the thing that failed.
const ACCENT = '#97f1f7'
const INK = '#e8e8f0'
const MONO = 'ui-monospace, Consolas, monospace'

const mono: CSSProperties = {
  margin: 0,
  maxWidth: '46ch',
  fontFamily: MONO,
  fontSize: 11,
  lineHeight: 1.9,
  letterSpacing: '0.08em',
  color: 'rgba(232, 232, 240, 0.5)',
}

const continueButton: CSSProperties = {
  marginTop: 12,
  padding: '12px 24px',
  fontFamily: MONO,
  fontSize: 11,
  letterSpacing: '0.16em',
  textTransform: 'uppercase',
  color: ACCENT,
  background: 'transparent',
  border: `1px solid ${ACCENT}`,
  borderRadius: 999,
  cursor: 'pointer',
}

/**
 * Stands in for the WebGL stage when the device cannot start one. Static, so it
 * costs nothing to render, and it says what still works rather than only what
 * failed.
 */
export function SceneFallback({ onContinue }: SceneFallbackProps) {
  return (
    <section
      aria-label="3D scene unavailable"
      style={{
        position: 'fixed',
        inset: 0,
        // Over the trace and the HUD, under the section spine (z 20), which
        // rises over it as the reader scrolls on.
        zIndex: 15,
        display: 'grid',
        placeItems: 'center',
        padding: 'clamp(24px, 6vw, 64px)',
        overflow: 'hidden',
        background: '#020204',
        backgroundImage: [
          'radial-gradient(ellipse at 50% 26%, rgba(151, 241, 247, 0.10), transparent 62%)',
          'radial-gradient(circle, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
        ].join(','),
        backgroundSize: 'auto, 26px 26px',
        color: INK,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        textAlign: 'center',
      }}
    >
      <div style={{ display: 'grid', justifyItems: 'center', gap: 14, maxWidth: 660 }}>
        <p
          style={{
            margin: 0,
            fontSize: 'clamp(2rem, 6.5vw, 3.4rem)',
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
          }}
        >
          {profile.fullName}
        </p>
        <p
          style={{
            margin: 0,
            fontSize: 'clamp(0.85rem, 2vw, 1rem)',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'rgba(232, 232, 240, 0.68)',
          }}
        >
          {profile.title}
        </p>
        <p style={mono}>
          <span style={{ color: ACCENT, letterSpacing: '0.2em' }}>3D SCENE UNAVAILABLE</span>
          {' / This device could not start WebGL. Everything below still works.'}
        </p>
        {onContinue ? (
          <button type="button" onClick={onContinue} style={continueButton}>
            Continue without the scene
          </button>
        ) : null}
      </div>
    </section>
  )
}
