import { MEATS_BY_ID } from '../data/meats'
import {
  grams, kcal, money, personTotals, pluralPieces, signedMoney,
  type Person, type Settings,
} from '../lib/calc'
import { ShareIcon } from './Icons'
import { Sheet } from './Sheet'

interface Props {
  people: Person[]
  settings: Settings
  onShare: () => void
  onClose: () => void
}

export function SummarySheet({ people, settings, onShare, onClose }: Props) {
  return (
    <Sheet title="Summary" onClose={onClose}>
      {people.map((p) => {
        const t = personTotals(p, settings)
        const ahead = t.net >= 0
        const eaten = Object.entries(p.counts)
          .filter(([id, c]) => c > 0 && MEATS_BY_ID[id])
          .sort((a, b) => b[1] - a[1])
        return (
          <section key={p.id} className="summary-card">
            <div className="summary-head">
              <h3>{p.name}</h3>
              {t.pieces > 0 && (
                <span className={`pill ${ahead ? 'good' : 'bad'}`}>{signedMoney(t.net)}</span>
              )}
            </div>

            {t.pieces === 0 ? (
              <p className="muted">Nothing logged yet.</p>
            ) : (
              <>
                <p className="summary-verdict">
                  {ahead
                    ? `Ate ${money(t.menuValue)} of menu meat for ${money(t.paid)}.`
                    : `${money(t.menuValue)} of menu meat so far for ${money(t.paid)}.`}
                  {t.breakEven && (
                    <> <strong>{pluralPieces(t.breakEven.pieces, t.breakEven.meat)} more {t.breakEven.meat.name}</strong> to break even.</>
                  )}
                </p>

                <div className="stat-grid">
                  <div><span className="stat-value">{kcal(t.kcal)}</span><span className="stat-label">kcal</span></div>
                  <div><span className="stat-value">{grams(t.protein)}</span><span className="stat-label">protein</span></div>
                  <div><span className="stat-value">{grams(t.fat)}</span><span className="stat-label">fat</span></div>
                  <div><span className="stat-value">{grams(t.carbs)}</span><span className="stat-label">carbs</span></div>
                </div>

                <ul className="summary-lines">
                  <li><span>Menu value</span><span>{money(t.menuValue)}</span></li>
                  <li><span>Grocery value</span><span>≈{money(t.groceryValue)}</span></li>
                  <li><span>Paid</span><span>{money(t.paid)}</span></li>
                </ul>

                <p className="summary-eaten">
                  {eaten.map(([id, c]) => `${c} ${MEATS_BY_ID[id].name}`).join(' · ')}
                </p>
              </>
            )}
          </section>
        )
      })}

      <button className="primary-button" onClick={onShare}>
        <ShareIcon /> Share Report
      </button>
      <p className="group-footer center">Estimates only. Prices are typical for LA / OC.</p>
    </Sheet>
  )
}
