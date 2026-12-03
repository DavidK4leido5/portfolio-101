/** Reloading again this soon after the last one is the loop, not the fix. */
const RELOAD_COOLDOWN_MS = 10_000
const RELOAD_AT_KEY = 'chunk-reload-at'

/**
 * A tab left open across a deploy asks for chunk names the new build no longer
 * has, so the next lazy import dies on a 404 instead of the router. Reloading
 * once picks up the new index; a failure inside the cooldown means the fresh
 * build is broken too and another reload would just spin.
 */
export function installChunkRecovery(): void {
  if (typeof window === 'undefined') return

  window.addEventListener('vite:preloadError', () => {
    // Private mode and cookie-blocked iframes throw on storage. Without a place
    // to record the attempt a reload could loop forever, so leave the page be.
    try {
      const last = Number(sessionStorage.getItem(RELOAD_AT_KEY) ?? 0)
      if (Date.now() - last < RELOAD_COOLDOWN_MS) return
      sessionStorage.setItem(RELOAD_AT_KEY, String(Date.now()))
    } catch {
      return
    }
    location.reload()
  })
}
