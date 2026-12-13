import { MEATS_BY_ID } from '../data/meats'
import {
  grams, kcal, mealTotals, money, moreOf, signedMoney,
  type Counts, type Settings,
} from '../lib/calc'
import { ShareIcon } from './Icons'
import { Sheet } from './Sheet'

interface Props {
  counts: Counts
  settings: Settings
  onShare: () => void
  onAddPrice: () => void
  onClose: () => void
}

export function SummarySheet({ counts, settings, onShare, onAddPrice, onClose }: Props) {
  const t = mealTotals(counts, settings)
  const hasPrice = t.paid > 0
  const ahead = t.net >= 0
  const eaten = Object.entries(counts)
    .filter(([id, c]) => c > 0 && MEATS_BY_ID[id])
    .sort((a, b) => b[1] - a[1])

  return (
    <Sheet title="Summary" onClose={onClose}>
      <section className="summary-card">
        {hasPrice ? (
          <>
            <div className="summary-head">
              <span className={`summary-big ${ahead ? 'good' : 'bad'}`}>{signedMoney(t.net)}</span>
              <span className="muted">{ahead ? 'You won' : 'Not yet'}</span>
            </div>
            <p className="summary-verdict">
              {money(t.menuValue)} of menu meat for {money(t.paid)}.
              {t.breakEven && (
                <> Eat <strong>{moreOf(t.breakEven.pieces, t.breakEven.meat)}</strong> to break even.</>
              )}
            </p>
          </>
        ) : (
          <>
            <div className="summary-head">
              <span className="summary-big">{money(t.menuValue)}</span>
              <span className="muted">menu value</span>
            </div>
            <p className="summary-verdict">
              <button className="inline-link" onClick={onAddPrice}>Add your price</button> to see if you
              came out ahead.
            </p>
          </>
        )}

        <div className="stat-grid">
          <div><span className="stat-value">{kcal(t.kcal)}</span><span className="stat-label">kcal</span></div>
          <div><span className="stat-value">{grams(t.protein)}</span><span className="stat-label">protein</span></div>
          <div><span className="stat-value">{grams(t.fat)}</span><span className="stat-label">fat</span></div>
          <div><span className="stat-value">{grams(t.carbs)}</span><span className="stat-label">carbs</span></div>
        </div>

        <ul className="summary-lines">
          <li><span>Menu value</span><span>{money(t.menuValue)}</span></li>
          <li><span>Grocery value</span><span>≈{money(t.groceryValue)}</span></li>
          {hasPrice && <li><span>Paid</span><span>{money(t.paid)}</span></li>}
        </ul>

        {eaten.length > 0 && (
          <p className="summary-eaten">
            {eaten.map(([id, c]) => `${c} ${MEATS_BY_ID[id].name}`).join(' · ')}
          </p>
        )}
      </section>

      <button className="primary-button" onClick={onShare}>
        <ShareIcon /> Share
      </button>
      <p className="group-footer center">Estimates only. Prices are typical for LA / OC.</p>
    </Sheet>
  )
}
