import { AlertTriangle, Inbox, RefreshCw, Plus } from 'lucide-react'

export function InlineLoading({ label = 'Loading…' }) {
  return (
    <div className="inline-loading">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="banner-error">
      <AlertTriangle size={18} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{message}</span>
      {onRetry && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRetry}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <RefreshCw size={13} />
          <span>Retry</span>
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title = 'No records found', message, actionLabel, onAction }) {
  return (
    <div className="state-block">
      <Inbox size={42} strokeWidth={1.4} />
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onAction}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 4 }}
        >
          <Plus size={14} />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  )
}
