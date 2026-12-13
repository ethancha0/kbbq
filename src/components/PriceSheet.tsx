import { PRICES_AS_OF } from '../data/meats'
import { money, totalPaid, type Settings } from '../lib/calc'
import { Sheet } from './Sheet'

interface Props {
  settings: Settings
  onChange: (s: Partial<Settings>) => void
  onClose: () => void
}

function NumberRow(props: {
  id: string
  label: string
  value: number
  prefix?: string
  suffix?: string
  placeholder?: string
  max: number
  autoFocus?: boolean
  onChange: (n: number) => void
}) {
  const shown = Number.isFinite(props.value) && props.value !== 0 ? String(props.value) : ''
  const width = Math.max(2, (shown || props.placeholder || '').length) + 0.6
  return (
    <li className="row">
      <label className="row-title" htmlFor={props.id}>{props.label}</label>
      <div className="row-number">
        {props.prefix && <span className="affix">{props.prefix}</span>}
        <input
          id={props.id}
          className="row-input"
          type="number"
          inputMode="decimal"
          min={0}
          max={props.max}
          step="any"
          placeholder={props.placeholder}
          autoFocus={props.autoFocus}
          style={{ width: `${width}ch` }}
          value={shown}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const n = parseFloat(e.target.value)
            props.onChange(Number.isFinite(n) ? Math.min(props.max, Math.max(0, n)) : 0)
          }}
        />
        {props.suffix && <span className="affix">{props.suffix}</span>}
      </div>
    </li>
  )
}

export function PriceSheet({ settings, onChange, onClose }: Props) {
  const noPriceYet = !(settings.aycePrice > 0)
  return (
    <Sheet title="Price" onClose={onClose}>
      <p className="group-header">What you paid</p>
      <ul className="group">
        <NumberRow id="ayce" label="Per person" prefix="$" placeholder="40" value={settings.aycePrice}
          max={500} autoFocus={noPriceYet} onChange={(aycePrice) => onChange({ aycePrice })} />
        <NumberRow id="tax" label="Tax" suffix="%" placeholder="0" value={settings.taxPct} max={30}
          onChange={(taxPct) => onChange({ taxPct })} />
        <NumberRow id="tip" label="Tip" suffix="%" placeholder="0" value={settings.tipPct} max={50}
          onChange={(tipPct) => onChange({ tipPct })} />
        <li className="row">
          <span className="row-title">Total</span>
          <span className="row-value">{money(totalPaid(settings))}</span>
        </li>
      </ul>
      <p className="group-footer">
        Tax defaults to LA County (9.5%). Tip is on the price before tax.
      </p>

      <p className="group-footer spaced">
        “Menu value” is what the meat you ate would cost ordered à la carte at a typical LA / OC
        spot; “Grocery” is what it costs at a Korean market. Prices are rough estimates
        ({PRICES_AS_OF}). Calories and protein are USDA-based estimates for cooked meat.
      </p>
    </Sheet>
  )
}
