import { lazy, Suspense, useEffect, useState } from 'react'
import { useSceneStore } from './store/sceneStore'
import { PortfolioUI } from './ui/PortfolioUI'
import { LoadingScreen } from './ui/LoadingScreen'
import { HeroMark } from './ui/HeroMark'
import { ScrollDriver } from './scroll/ScrollDriver'
import { useSceneVisibility } from './scene/useSceneVisibility'
import { detectTier } from './lib/quality'
import { Cursor } from './ui/Cursor'
import { ScrollProgress } from './ui/ScrollProgress'
import { SwarmHint } from './ui/SwarmHint'
import { Soundscape } from './audio/Soundscape'
import { SoundToggle } from './audio/SoundToggle'
import { ErrorBoundary } from './ui/ErrorBoundary'
import { SceneFallback } from './ui/SceneFallback'

/*
 * The stage is its own chunk. three, R3F, postprocessing and the point clouds
 * were about 2.9 MB of the old single entry bundle, and none of it is needed to
 * paint the shell. Importing it lazily means the splash and the sections can
 * arrive first and the stage streams in behind them.
 *
 * The factory marks the chunk as loaded, which is what the loader reports. It
 * is deferred a tick so the store update never lands inside React's render.
 */
const HomeScene = lazy(() =>
  import('./scene/HomeScene').then((m) => {
    setTimeout(() => useSceneStore.getState().markSceneLoaded(), 0)
    return { default: m.HomeScene }
  }),
)

/*
 * R3F builds its renderer inside an effect, so a missing WebGL context is thrown
 * off the render path where no error boundary can see it. Probe before mounting
 * the stage: one throwaway context, released immediately.
 */
function canStartScene(): boolean {
  if (typeof document === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

export default function App() {
  const [canScene] = useState(canStartScene)
  const sceneReady = useSceneStore((s) => s.sceneReady)
  const sceneFailed = useSceneStore((s) => s.sceneFailed)
  const loadPhase = useSceneStore((s) => s.loadPhase)
  const tier = useSceneStore((s) => s.qualityTier)
  const scrollZone = useSceneStore((s) => s.scrollZone)
  // Brain stage stops rendering once the cover paints over it, then unmounts if
  // the user stays down there. See useSceneVisibility.
  const sceneState = useSceneVisibility('[data-testid="scene-cover-sentinel"]')

  /*
   * The static splash in index.html is painted before any script runs. The
   * first commit replaces it with the real loader, so take it down here, tell
   * its 15 s fail-safe that the app made it, and release the scroll lock it
   * set. If this effect never runs, the fail-safe clears it instead.
   */
  useEffect(() => {
    document.getElementById('boot')?.remove()
    document.documentElement.classList.remove('is-booting')
    ;(window as unknown as { __appMounted?: boolean }).__appMounted = true
  }, [])

  // No context at all: skip the stage instead of leaving the splash waiting.
  useEffect(() => {
    if (!canScene) useSceneStore.getState().failScene()
  }, [canScene])

  /*
   * A context can still die after the probe (GPU reset, too many contexts).
   * R3F reports that as an uncaught error, so catch that one message and let
   * the page continue without the stage.
   */
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      if (/webgl|WebGLRenderer/i.test(e.message)) useSceneStore.getState().failScene()
    }
    addEventListener('error', onError)
    return () => removeEventListener('error', onError)
  }, [])

  /*
   * Own the scroll position on load. Every visual state on this page is
   * scrubbed from scroll, so restoring the browser's remembered offset drops
   * the reader into the middle of the trace with the intro sequence still
   * running and the mask still closed — a worse first frame than the top.
   */
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    let to: ReturnType<typeof setTimeout>
    const onResize = () => {
      clearTimeout(to)
      to = setTimeout(() => useSceneStore.getState().setTier(detectTier()), 250)
    }
    addEventListener('resize', onResize)
    return () => { clearTimeout(to); removeEventListener('resize', onResize) }
  }, [])

  /*
   * The intro starts from the loading screen's button, which is also the
   * gesture the browser needs before it allows sound. Automated browsers
   * have no one to press it, so under test the intro starts on its own.
   */
  useEffect(() => {
    if (!sceneReady || loadPhase !== 'loading' || !navigator.webdriver) return
    const t = setTimeout(() => useSceneStore.getState().startIntro(), 1500)
    return () => clearTimeout(t)
  }, [sceneReady, loadPhase])

  // Hold the page still until the sector labels finish cascading in
  useEffect(() => {
    if (loadPhase === 'ready') return
    const html = document.documentElement
    const body = document.body
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = ''
      body.style.overflow = ''
    }
  }, [loadPhase])

  return (
    <div
      className="app-root"
      data-quality-tier={tier}
      data-scroll-zone={scrollZone}
      data-load-phase={loadPhase}
      data-scene-state={sceneState}
    >
      <div className="app-scene" data-testid="app-scene">
        {!sceneFailed && canScene && sceneState !== 'off' ? (
          <ErrorBoundary
            label="scene"
            fallback={<SceneFallback />}
            onError={() => useSceneStore.getState().failScene()}
          >
            <Suspense fallback={null}>
              <HomeScene paused={sceneState === 'paused'} />
            </Suspense>
          </ErrorBoundary>
        ) : null}
      </div>
      {/*
        Outside .app-scene on purpose: that element is a stacking context, so a
        fixed fallback inside it would sit under the trace's own layers. At the
        root it covers the stage and the trace, and the sections (z 20) still
        rise over it.
      */}
      {sceneFailed || !canScene ? <SceneFallback /> : null}
      <ScrollDriver />
      <HeroMark />
      <LoadingScreen />
      <PortfolioUI />
      <SwarmHint />
      <ScrollProgress />
      <Soundscape />
      <SoundToggle />
      <Cursor />
    </div>
  )
}
