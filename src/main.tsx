import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/global.css'
import './data/cloudRequest'
import { ErrorBoundary } from './ui/ErrorBoundary'
import { AppFallback } from './ui/AppFallback'
import { installChunkRecovery } from './lib/chunkRecovery'

// Start the point-cloud request with the shell; the scene awaits the same promise.
// A hashed chunk can 404 after a deploy. Reload once instead of dead-ending.
installChunkRecovery()

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary label="app" fallback={<AppFallback />}>
    <App />
  </ErrorBoundary>,
)
