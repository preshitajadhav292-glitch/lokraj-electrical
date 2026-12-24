import { Search, X } from 'lucide-react'

// A panel provides the white card + toolbar (search on the left, primary
// action button on the right) that list pages share.
export default function Panel({ searchValue, onSearchChange, searchPlaceholder, actions, children }) {
  return (
    <div className="panel">
      <div className="panel-toolbar">
        {onSearchChange ? (
          <div className="search-field">
            <Search size={15} style={{ flexShrink: 0 }} />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder || 'Search…'}
            />
            {searchValue && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => onSearchChange('')}
                title="Clear search"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ) : <div />}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{actions}</div>
      </div>
      {children}
    </div>
  )
}
