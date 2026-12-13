import { PRICES_AS_OF } from '../data/meats'
import { money, paidPerPerson, type Settings } from '../lib/calc'
import { Sheet } from './Sheet'

interface Props {
  settings: Settings
  onChange: (s: Partial<Settings>) => void
  onNewMeal: () => void
  onClose: () => void
}

function NumberRow(props: {
  id: string
  label: string
  value: number
  prefix?: string
  suffix?: string
  max: number
  onChange: (n: number) => void
}) {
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
          style={{ width: `${Math.max(2, String(Number.isFinite(props.value) ? props.value : '').length) + 0.6}ch` }}
          value={Number.isFinite(props.value) ? props.value : ''}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const n = parseFloat(e.target.value)
            props.onChange(Number.isFinite(n) ? Math.min(props.max, Math.max(0, n)) : NaN)
          }}
        />
        {props.suffix && <span className="affix">{props.suffix}</span>}
      </div>
    </li>
  )
}

export function SettingsSheet({ settings, onChange, onNewMeal, onClose }: Props) {
  return (
    <Sheet title="Settings" onClose={onClose}>
      <p className="group-header">What you paid</p>
      <ul className="group">
        <NumberRow id="ayce" label="AYCE price" prefix="$" value={settings.aycePrice} max={500}
          onChange={(aycePrice) => onChange({ aycePrice })} />
        <NumberRow id="tax" label="Tax" suffix="%" value={settings.taxPct} max={30}
          onChange={(taxPct) => onChange({ taxPct })} />
        <NumberRow id="tip" label="Tip" suffix="%" value={settings.tipPct} max={50}
          onChange={(tipPct) => onChange({ tipPct })} />
        <li className="row">
          <span className="row-title">Total per person</span>
          <span className="row-value">{money(paidPerPerson(settings))}</span>
        </li>
      </ul>
      <p className="group-footer">Everyone at the table pays the same AYCE price.</p>

      <ul className="group">
        <li className="row">
          <button
            className="row-button destructive"
            onClick={() => {
              if (confirm('Start a new meal? Everyone’s pieces go back to zero.')) {
                onNewMeal()
                onClose()
              }
            }}
          >
            New Meal
          </button>
        </li>
      </ul>

      <p className="group-footer">
        Prices are rough LA / OC estimates ({PRICES_AS_OF}). “Menu value” is what the meat would cost
        ordered à la carte; “Grocery” is what it costs at a Korean market. Calories and protein are
        USDA-based estimates for cooked meat. Hold + on any meat to add 5.
      </p>
    </Sheet>
  )
}
