import { useCallback, useEffect, useState } from 'react'
import { CATEGORIES, MEATS } from './data/meats'
import { grams, kcal, personTotals, signedMoney } from './lib/calc'
import { buildShareText } from './lib/share'
import { useStore } from './state/store'
import { ChevronUpIcon, GearIcon, ShareIcon } from './components/Icons'
import { MeatRow } from './components/MeatRow'
import { PeopleBar } from './components/PeopleBar'
import { PersonSheet } from './components/PersonSheet'
import { SettingsSheet } from './components/SettingsSheet'
import { SummarySheet } from './components/SummarySheet'

type Open = { kind: 'none' } | { kind: 'summary' } | { kind: 'settings' } | { kind: 'person'; id: string }

export default function App() {
  const [state, dispatch] = useStore()
  const [open, setOpen] = useState<Open>({ kind: 'none' })
  const [toast, setToast] = useState<string | null>(null)
  const close = useCallback(() => setOpen({ kind: 'none' }), [])

  const active = state.people.find((p) => p.id === state.activeId) ?? state.people[0]
  const totals = personTotals(active, state.settings)
  const editing = open.kind === 'person' ? state.people.find((p) => p.id === open.id) : undefined

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 1800)
    return () => window.clearTimeout(t)
  }, [toast])

  const share = async () => {
    const text = buildShareText(state.people, state.settings, window.location.origin)
    if (navigator.share) {
      try {
        await navigator.share({ text })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
        // fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      setToast('Copied to clipboard')
    } catch {
      setToast('Couldn’t copy. Try again.')
    }
  }


  return (
    <div className="app">
      <header className="nav">
        <button className="icon-button" aria-label="Settings" onClick={() => setOpen({ kind: 'settings' })}>
          <GearIcon />
        </button>
        <button className="icon-button" aria-label="Share report" onClick={share}>
          <ShareIcon />
        </button>
      </header>

      <h1 className="large-title">KBBQ</h1>
      <p className="subtitle">Count your pieces. See if you won.</p>

      <PeopleBar
        people={state.people}
        activeId={active.id}
        onSelect={(id) => dispatch({ type: 'select-person', id })}
        onEdit={(id) => setOpen({ kind: 'person', id })}
        onAdd={() => dispatch({ type: 'add-person' })}
      />

      <main>
        {CATEGORIES.map((cat) => (
          <section key={cat}>
            <h2 className="group-header">{cat}</h2>
            <ul className="group">
              {MEATS.filter((m) => m.category === cat).map((meat) => (
                <MeatRow
                  key={meat.id}
                  meat={meat}
                  count={active.counts[meat.id] ?? 0}
                  onChange={(delta) => dispatch({ type: 'add-pieces', meatId: meat.id, delta })}
                />
              ))}
            </ul>
          </section>
        ))}
        <p className="group-footer center">Hold + to add 5 · Tap a name again to rename</p>
      </main>

      <button className="bottom-bar" onClick={() => setOpen({ kind: 'summary' })} aria-label="Open summary">
        <span className="bottom-stat">
          <span className="stat-value">{kcal(totals.kcal)}</span>
          <span className="stat-label">kcal</span>
        </span>
        <span className="bottom-stat">
          <span className="stat-value">{grams(totals.protein)}</span>
          <span className="stat-label">protein</span>
        </span>
        <span className="bottom-stat">
          <span className={`stat-value ${totals.paid === 0 ? '' : totals.net >= 0 ? 'good' : 'bad'}`}>
            {signedMoney(totals.net)}
          </span>
          <span className="stat-label">
            {totals.breakEven ? `${totals.breakEven.pieces} more to even` : 'vs. paid'}
          </span>
        </span>
        <span className="bottom-chevron"><ChevronUpIcon /></span>
      </button>

      {open.kind === 'summary' && (
        <SummarySheet people={state.people} settings={state.settings} onShare={share} onClose={close} />
      )}
      {open.kind === 'settings' && (
        <SettingsSheet
          settings={state.settings}
          onChange={(settings) => dispatch({ type: 'set-settings', settings })}
          onNewMeal={() => dispatch({ type: 'new-meal' })}
          onClose={close}
        />
      )}
      {editing && (
        <PersonSheet
          key={editing.id}
          person={editing}
          canRemove={state.people.length > 1}
          onRename={(name) => dispatch({ type: 'rename-person', id: editing.id, name })}
          onRemove={() => dispatch({ type: 'remove-person', id: editing.id })}
          onClose={close}
        />
      )}

      <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  )
}
