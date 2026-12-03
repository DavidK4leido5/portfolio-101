import { Component, type ErrorInfo, type ReactNode } from 'react'

/** A node, or a render prop that also hands back a way out. */
export type ErrorBoundaryFallback =
  | ReactNode
  | ((error: Error, reset: () => void) => ReactNode)

export type ErrorBoundaryProps = {
  children?: ReactNode
  fallback: ErrorBoundaryFallback
  /** Pass the crash to the app's reporter without the boundary owning one. */
  onError?: (error: Error, info: ErrorInfo) => void
  /** Tags the console line, so several boundaries stay tellable apart. */
  label?: string
}

type ErrorBoundaryState = { error: Error | null }

/** React can throw anything; the fallback signature promises an Error. */
const toError = (thrown: unknown): Error =>
  thrown instanceof Error ? thrown : new Error(String(thrown))

/**
 * Catches a crash in one subtree so the rest of the page keeps running. Resetting
 * clears the error, which remounts the failed subtree instead of leaving a
 * half-rendered one behind.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(thrown: unknown): ErrorBoundaryState {
    return { error: toError(thrown) }
  }

  componentDidCatch(thrown: unknown, info: ErrorInfo): void {
    const error = toError(thrown)
    console.error(`[${this.props.label ?? 'ErrorBoundary'}] render error`, error, info.componentStack)
    this.props.onError?.(error, info)
  }

  /** Bound on the instance so a render prop can hand it straight to a button. */
  reset = (): void => {
    this.setState({ error: null })
  }

  render(): ReactNode {
    const { error } = this.state
    if (!error) return this.props.children

    const { fallback } = this.props
    return typeof fallback === 'function' ? fallback(error, this.reset) : fallback
  }
}
