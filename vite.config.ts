import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // Relative base emits ./assets/... so one build works at the custom domain
  // root AND at davidk4leido5.github.io/portfolio-101/. An absolute '/' base
  // 404s the JS on the project URL; '/repo-name/' 404s it on the custom domain.
  base: process.env.VITE_BASE_PATH ?? './',
  server: {
    port: 5173,
    strictPort: true,
    // Scratch files are not app source, and on Windows a file that is still
    // being written or deleted can make the watcher die with EBUSY. Tests copy
    // themselves into tests/; editors write '.name.pid.uuid.tmpdir/' next to
    // the file and rename it. Leave both out of the watch.
    watch: {
      ignored: [
        '**/tests/**',
        '**/dist/**',
        '**/.ssr/**',
        // Editors (and the harness) write '.name.pid.uuid.tmpdir/name.tmp' next
        // to a file and rename it. Windows locks the temp before the watcher
        // gets there, and Vite dies with EBUSY. They are never app source.
        '**/*.tmpdir/**',
      ],
    },
  },
  preview: { port: 4173, strictPort: true },
  // The SSR build only feeds scripts/prerender.mjs; it needs no public/ copy
  publicDir: isSsrBuild ? false : 'public',
}))
