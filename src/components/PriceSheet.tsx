import { useState } from 'react'
import { PRICES_AS_OF } from '../data/meats'
import { money, totalPaid, type Settings } from '../lib/calc'
import { Sheet } from './Sheet'

interface Props {
  settings: Settings
  onChange: (s: Partial<Settings>) => void
  onShareLink: () => void
  onClose: () => void
}

function NumberRow(props: {
  id: string
  label: string
  value: number
  prefix?: string
  suffix?: string
  max: number
  autoFocus?: boolean
  onChange: (n: number) => void
}) {
  // Keep exactly what was typed ("9." on the way to "9.5"); only the parsed number goes up.
  const [draft, setDraft] = useState(() =>
    Number.isFinite(props.value) && props.value !== 0 ? String(props.value) : '',
  )
  const width = Math.max(2, draft.length) + 0.6
  return (
    <li className="row">
      <label className="row-title" htmlFor={props.id}>{props.label}</label>
      <div className="row-number">
        {props.prefix && <span className="affix">{props.prefix}</span>}
        <input
          id={props.id}
          className={`row-input${draft ? '' : ' empty'}`}
          type="number"
          inputMode="decimal"
          min={0}
          max={props.max}
          step="any"
          autoFocus={props.autoFocus}
          style={{ width: `${width}ch` }}
          value={draft}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            setDraft(e.target.value)
            const n = parseFloat(e.target.value)
            props.onChange(Number.isFinite(n) ? Math.min(props.max, Math.max(0, n)) : 0)
          }}
        />
        {props.suffix && <span className="affix">{props.suffix}</span>}
      </div>
    </li>
  )
}

export function PriceSheet({ settings, onChange, onShareLink, onClose }: Props) {
  const noPriceYet = !(settings.aycePrice > 0)
  return (
    <Sheet title="Price" onClose={onClose}>
      <p className="sheet-prompt">How much was your KBBQ per person?</p>
      <ul className="group">
        <NumberRow id="ayce" label="Price per person" prefix="$" value={settings.aycePrice}
          max={500} autoFocus={noPriceYet} onChange={(aycePrice) => onChange({ aycePrice })} />
        <NumberRow id="tax" label="Tax" suffix="%" value={settings.taxPct} max={30}
          onChange={(taxPct) => onChange({ taxPct })} />
        <NumberRow id="tip" label="Tip" suffix="%" value={settings.tipPct} max={50}
          onChange={(tipPct) => onChange({ tipPct })} />
        <li className="row">
          <span className="row-title">Total</span>
          <span className="row-value">{noPriceYet ? '—' : money(totalPaid(settings))}</span>
        </li>
      </ul>
      <p className="group-footer">
        Tax defaults to LA County (9.5%). Tip is on the price before tax.
      </p>

      <ul className="group">
        <li className="row">
          <button className="row-button" disabled={noPriceYet} onClick={onShareLink}>
            Share price link
          </button>
        </li>
      </ul>
      <p className="group-footer">
        {noPriceYet
          ? 'Add a price to send your table a link with it filled in.'
          : 'Send your table a link that opens with this price filled in.'}
      </p>

      <p className="group-footer spaced">
        “Menu value” is what the meat you ate would cost ordered à la carte at a typical LA / OC
        spot; “Grocery” is what it costs at a Korean market. Prices are rough estimates
        ({PRICES_AS_OF}). Calories and protein are USDA-based estimates for cooked meat.
      </p>
    </Sheet>
  )
}
