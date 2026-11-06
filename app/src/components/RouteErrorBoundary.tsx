import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  /** Changing this value (e.g. the current pathname) clears a captured error. */
  resetKey?: string
}

interface State {
  error: Error | null
}

/**
 * Catches render-time crashes so a single broken page shows a recoverable
 * message instead of a blank screen.
 */
export default class RouteErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Aetherius page crashed:', error, info.componentStack)
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <main className="min-h-screen bg-[#070709] flex flex-col items-center justify-center text-center px-6">
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#B0122A] mb-3">
          [ ERROR ] — CHRONICLE DISRUPTED
        </span>
        <h1 className="font-display text-3xl text-[#E2D9C8] tracking-wide mb-4">
          This Page Failed to Load
        </h1>
        <p className="font-body text-sm text-[#9C9384] max-w-md leading-relaxed mb-6">
          An unexpected error occurred while rendering this page.
        </p>
        <code className="font-mono text-xs text-[#9C9384]/80 mb-8 max-w-lg break-words">
          {this.state.error.message}
        </code>
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-[#C8A24A] text-[#070709] font-mono text-xs uppercase tracking-widest font-semibold cursor-pointer"
          >
            Reload Page
          </button>
          <a
            href="/"
            className="px-5 py-2.5 rounded-xl border border-white/15 text-[#E2D9C8] font-mono text-xs uppercase tracking-widest"
          >
            Return Home
          </a>
        </div>
      </main>
    )
  }
}
