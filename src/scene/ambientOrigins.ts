import { brainSurface } from '../data/clouds'
import { uniforms } from './shared'

/**
 * Ambient wave origins are random points on the brain surface, new each load.
 * They live here rather than in `shared.ts` so that importing the shared
 * uniforms from the UI or the audio engine does not pull the point cloud into
 * the entry bundle. Called once, from the scene chunk.
 */
export function seedAmbientOrigins(count = 8) {
  const n = brainSurface.length / 3
  for (const origin of uniforms.uAmbientOrigins.value.slice(0, count)) {
    const i = (Math.random() * n) | 0
    origin.set(brainSurface[i * 3], brainSurface[i * 3 + 1], brainSurface[i * 3 + 2])
  }
}
