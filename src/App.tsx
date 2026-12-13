import { useCallback, useEffect, useState } from 'react'
import { CATEGORIES, MEATS } from './data/meats'
import { grams, kcal, mealTotals, money, signedMoney } from './lib/calc'
import { buildShareText } from './lib/share'
import { useStore } from './state/store'
import { ChevronUpIcon, ShareIcon } from './components/Icons'
import { MeatRow } from './components/MeatRow'
import { PriceSheet } from './components/PriceSheet'
import { SummarySheet } from './components/SummarySheet'

type Open = 'none' | 'summary' | 'price'

export default function App() {
  const [{ counts, settings }, dispatch] = useStore()
  const [open, setOpen] = useState<Open>('none')
  const [toast, setToast] = useState<string | null>(null)
  const close = useCallback(() => setOpen('none'), [])

  const totals = mealTotals(counts, settings)
  const hasPrice = totals.paid > 0

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 1800)
    return () => window.clearTimeout(t)
  }, [toast])

  const share = async () => {
    const text = buildShareText(counts, settings, window.location.origin)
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

  const newMeal = () => {
    if (confirm('Start a new meal? All counts go back to zero.')) dispatch({ type: 'new-meal' })
  }

  return (
    <div className="app">
      <header className="nav">
        <button className="icon-button" aria-label="Share" onClick={share}>
          <ShareIcon />
        </button>
      </header>

      <h1 className="large-title">KBBQ</h1>
      <p className="subtitle">Count what you eat. See if you won.</p>
      <p className="callout">
        <strong>1 = one slice</strong>, not a plate. Tap + every time you eat a piece.
      </p>

      <main>
        {CATEGORIES.map((cat) => (
          <section key={cat}>
            <h2 className="group-header">{cat}</h2>
            <ul className="group">
              {MEATS.filter((m) => m.category === cat).map((meat) => (
                <MeatRow
                  key={meat.id}
                  meat={meat}
                  count={counts[meat.id] ?? 0}
                  onChange={(delta) => dispatch({ type: 'add-pieces', meatId: meat.id, delta })}
                />
              ))}
            </ul>
          </section>
        ))}

        <h2 className="group-header">Your meal</h2>
        <ul className="group">
          <li className="row">
            <button className="row-button" onClick={() => setOpen('price')}>
              {hasPrice ? 'Price per person' : 'How much per person?'}
            </button>
            <span className="row-value">
              {hasPrice ? money(settings.aycePrice) : 'Add'}
            </span>
          </li>
          <li className="row">
            <button className="row-button destructive" onClick={newMeal}>New Meal</button>
          </li>
        </ul>
        <p className="group-footer center">Hold + to add 5</p>
      </main>

      <div className="bottom-bar">
        <button className="bottom-stats" onClick={() => setOpen('summary')} aria-label="Open summary">
          <span className="bottom-stat">
            <span className="stat-value">{kcal(totals.kcal)}</span>
            <span className="stat-label">kcal</span>
          </span>
          <span className="bottom-stat">
            <span className="stat-value">{grams(totals.protein)}</span>
            <span className="stat-label">protein</span>
          </span>
          {hasPrice && (
            <span className="bottom-stat">
              <span className={`stat-value ${totals.net >= 0 ? 'good' : 'bad'}`}>{signedMoney(totals.net)}</span>
              <span className="stat-label">
                {totals.breakEven ? `${totals.breakEven.pieces} more to even` : 'vs. paid'}
              </span>
            </span>
          )}
          {hasPrice && <span className="bottom-chevron"><ChevronUpIcon /></span>}
        </button>
        {!hasPrice && (
          <button className="bottom-price" onClick={() => setOpen('price')}>
            Add price
          </button>
        )}
      </div>

      {open === 'summary' && (
        <SummarySheet
          counts={counts}
          settings={settings}
          onShare={share}
          onAddPrice={() => setOpen('price')}
          onClose={close}
        />
      )}
      {open === 'price' && (
        <PriceSheet
          settings={settings}
          onChange={(s) => dispatch({ type: 'set-settings', settings: s })}
          onClose={close}
        />
      )}

      <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  )
}
