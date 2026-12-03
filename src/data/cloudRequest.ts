import cloudUrl from './clouds.bin?url'

/**
 * The packed cloud buffer, requested as soon as the shell runs.
 *
 * The stage cannot draw without it, and leaving the request inside the scene
 * module put the 282 KB behind three.js: the scene chunk and the renderer
 * download first, then the data. Starting it here overlaps the three downloads
 * and, with the preload link in index.html, the browser starts it at parse time.
 *
 * The rejection is handled once here so an early failure (offline, 404 after a
 * deploy) does not surface as an unhandled rejection before the scene awaits it.
 */
// `crossorigin="anonymous"` on the preload link uses same-origin credentials for
// a same-origin URL. Asking fetch for 'omit' made the two requests differ, and
// the browser downloaded the buffer twice.
const request = fetch(cloudUrl, { mode: 'cors' }).then((response) => {
  if (!response.ok) throw new Error(`clouds: HTTP ${response.status}`)
  return response.arrayBuffer()
})

request.catch(() => {})

export const cloudRequest = request
