/**
 * The first load must not absorb the stage again.
 *
 * The scene (three, R3F, postprocessing and the point clouds) is a lazy chunk.
 * If a refactor pulls it back into the entry, the splash goes back to waiting on
 * 3 MB and nothing in the smoke suite notices. This reads dist/ and fails on
 * that one regression.
 *
 *   pnpm build && node tests/bundle-budget.mjs
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const assets = fileURLToPath(new URL('../dist/assets/', import.meta.url))
const html = readFileSync(fileURLToPath(new URL('../dist/index.html', import.meta.url)), 'utf8')

const errors = []
const check = (ok, msg) => {
  if (ok) console.log('ok:', msg)
  else { errors.push(msg); console.error('FAIL:', msg) }
}

/** The script tag Vite injected; its src is the entry chunk. */
const entryFile = html.match(/<script[^>]+type="module"[^>]+src="\.\/assets\/([^"]+)"/)?.[1]
check(Boolean(entryFile), 'index.html names its entry chunk')

const chunks = readdirSync(assets).filter((f) => f.endsWith('.js'))
const gz = (f) => gzipSync(readFileSync(assets + f), { level: 9 }).length
const kb = (n) => Math.round(n / 1024)

for (const f of chunks.sort((a, b) => gz(b) - gz(a))) {
  console.log(`     ${String(kb(gz(f))).padStart(4)} KB gzip  ${f}`)
}

if (entryFile) {
  const entry = gz(entryFile)
  const source = readFileSync(assets + entryFile, 'utf8')
  check(entry < 250 * 1024, `entry is ${kb(entry)} KB gzip, under the 250 KB budget`)
  // 'THREE.WebGLRenderer', not 'WebGLRenderer': App has an error listener whose
  // regex mentions the name, which is not the renderer itself.
  check(!source.includes('THREE.WebGLRenderer'), 'entry does not carry the three.js renderer')
}

const sceneChunk = chunks.find((f) => /^HomeScene-.*\.js$/.test(f))
check(Boolean(sceneChunk), 'the stage is its own chunk (HomeScene-*.js)')
if (sceneChunk) check(gz(sceneChunk) < 200 * 1024, `stage code is ${kb(gz(sceneChunk))} KB gzip, under the 200 KB budget`)

const cloudBin = readdirSync(assets).find((f) => /^clouds-.*\.bin$/.test(f))
check(Boolean(cloudBin), 'the point clouds ship as one binary asset')
if (cloudBin) {
  const bytes = statSync(assets + cloudBin).size
  console.log(`     ${String(kb(bytes)).padStart(4)} KB raw   ${cloudBin}`)
  check(bytes < 320 * 1024, `point clouds are ${kb(bytes)} KB, under the 320 KB budget`)
}

check(html.includes('id="boot"'), 'the static splash is in the built HTML')
check(!html.includes('fonts.googleapis.com'), 'no third-party font stylesheet in the HTML')

if (errors.length) {
  console.error(`\n${errors.length} failure(s)`)
  process.exit(1)
}
console.log('\nBUNDLE BUDGET PASS')
