import { cloudRequest } from './cloudRequest'

/**
 * The four point clouds the stage morphs between, as one quantized binary.
 *
 * Baking them as TypeScript literals put 2 MB of decimal coordinates in the
 * scene chunk, and every digit was parsed before the first frame. The binary is
 * 12k points per cloud at int16 precision: a coordinate is off by at most
 * 0.00012, far below the 0.006 jitter the sampler adds, and the browser reads it
 * as an ArrayBuffer instead of JavaScript.
 *
 * Top-level await on purpose: importing this module resolves only once the
 * buffer is decoded, so every consumer can keep treating the surfaces as plain
 * Float32Arrays. The chunk is lazy, so the load happens behind the splash.
 */

const MAGIC = 0x434c4431 // 'CLD1'
const HEADER = 16

type Clouds = { count: number; arrays: Float32Array[] }

function decode(buffer: ArrayBuffer): Clouds {
  if (buffer.byteLength < HEADER) throw new Error('clouds: truncated header')

  const head = new DataView(buffer)
  if (head.getUint32(0, true) !== MAGIC) throw new Error('clouds: wrong magic')
  const count = head.getUint32(4, true)
  const scale = head.getFloat32(8, true)
  const layers = head.getUint32(12, true)

  const per = count * 3
  if (!scale || layers === 0) throw new Error('clouds: bad header')
  if (buffer.byteLength !== HEADER + layers * per * 2) {
    throw new Error(`clouds: expected ${HEADER + layers * per * 2} bytes, got ${buffer.byteLength}`)
  }

  const ints = new Int16Array(buffer, HEADER, layers * per)
  const k = 1 / scale
  const arrays = Array.from({ length: layers }, (_, layer) => {
    const out = new Float32Array(per)
    const offset = layer * per
    for (let i = 0; i < per; i++) out[i] = ints[offset + i] * k
    return out
  })

  return { count, arrays }
}

const { count, arrays } = decode(await cloudRequest)

export const BRAIN_SURFACE_COUNT = count
export const SHAPE_SURFACE_COUNT = count

/** Unordered surface, used to seed ambient wave origins. */
export const brainSurface = arrays[0]
/** Index-aligned morph targets: brain, network globe, layered stack. */
export const brainSortedSurface = arrays[1]
export const networkSurface = arrays[2]
export const stackSurface = arrays[3]
