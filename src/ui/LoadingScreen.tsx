import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useSceneStore } from '../store/sceneStore'
import { profile } from '../content/portfolio'
import { audio } from '../audio/engine'

/** After this long without a first frame, offer a way past the stage. */
const STALL_MS = 12000

export function LoadingScreen() {
  const loadPhase = useSceneStore((s) => s.loadPhase)
  const sceneReady = useSceneStore((s) => s.sceneReady)
  const sceneLoaded = useSceneStore((s) => s.sceneLoaded)
  const sceneFailed = useSceneStore((s) => s.sceneFailed)
  const ref = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const wakeRef = useRef<HTMLButtonElement>(null)
  const valueRef = useRef(0)
  const [gate, setGate] = useState(false)
  const [stalled, setStalled] = useState(false)

  /*
   * Once the stage is up, offer the way in immediately. The old 700 ms pause
   * existed to let the first frame settle, but it reads as a hang on a slow
   * device and the frame is already behind the overlay.
   */
  useEffect(() => {
    if (!sceneReady || navigator.webdriver) return
    setGate(true)
  }, [sceneReady])

  useEffect(() => {
    if (gate) wakeRef.current?.focus({ preventScroll: true })
  }, [gate])

  /*
   * A device that cannot start WebGL used to sit on this screen forever. Give
   * it a way past the stage instead of leaving the page scroll-locked.
   */
  useEffect(() => {
    if (sceneReady || sceneFailed) return
    const t = setTimeout(() => setStalled(true), STALL_MS)
    return () => clearTimeout(t)
  }, [sceneReady, sceneFailed])

  /** This click is the gesture that lets sound start, so it plays from here. */
  const enter = (withSound: boolean) => {
    audio.setMuted(!withSound)
    audio.unlock()
    useSceneStore.getState().startIntro()
  }

  useEffect(() => {
    const bar = barRef.current
    const pct = pctRef.current
    if (!bar || !pct) return
    // Three real stages, not an invented 72%: shell up, chunk in, first frame.
    const target = sceneReady ? 100 : sceneLoaded ? 78 : 34
    const obj = { v: valueRef.current }
    const tw = gsap.to(obj, {
      v: target,
      duration: sceneReady ? 0.4 : 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        valueRef.current = obj.v
        bar.style.width = `${obj.v}%`
        pct.textContent = `${Math.round(obj.v)}%`
      },
    })
    return () => { tw.kill() }
  }, [sceneReady, sceneLoaded])

  useEffect(() => {
    if (loadPhase === 'loading') return
    const el = ref.current
    if (!el) return
    gsap.to(el, {
      autoAlpha: 0,
      duration: 0.85,
      ease: 'power2.inOut',
      onComplete: () => { el.style.visibility = 'hidden' },
    })
  }, [loadPhase])

  return (
    <div className="loader" ref={ref} data-testid="loading-screen" aria-hidden={loadPhase !== 'loading'}>
      <div className="loader-core">
        <p className="loader-kicker">The Adaptive Mind</p>
        <p className="loader-title">
          {profile.hero.beats[0]?.text ?? profile.title}
        </p>
        <div className="loader-bar"><div className="loader-bar-fill" ref={barRef} /></div>
        <p className="loader-meta">
          {sceneReady ? 'Surface mapped' : sceneLoaded ? 'Building the swarm' : 'Mapping surface nodes'}{' '}
          <span ref={pctRef}>0%</span>
        </p>

        {stalled && !gate && (
          <p className="loader-note">
            Taking longer than expected.{' '}
            <button
              type="button"
              className="loader-silent"
              onClick={() => useSceneStore.getState().failScene()}
            >
              Enter without the scene
            </button>
          </p>
        )}

        <div className="loader-gate" data-shown={gate} inert={!gate}>
          <button
            type="button"
            className="loader-wake"
            ref={wakeRef}
            onClick={() => enter(true)}
          >
            Wake the swarm
            <span aria-hidden>→</span>
          </button>
          <p className="loader-note">Sound on. Best with headphones.</p>
          <button type="button" className="loader-silent" onClick={() => enter(false)}>
            Enter without sound
          </button>
        </div>
      </div>
    </div>
  )
}
