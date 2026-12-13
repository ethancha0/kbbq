import { useRef } from 'react'
import type { Meat } from '../data/meats'
import { MinusIcon, PlusIcon } from './Icons'

interface Props {
  meat: Meat
  count: number
  onChange: (delta: number) => void
}

const HOLD_MS = 450
const HOLD_ADD = 5

function tick() {
  navigator.vibrate?.(8)
}

export function MeatRow({ meat, count, onChange }: Props) {
  const holdTimer = useRef<number | null>(null)
  const held = useRef(false)

  const startHold = () => {
    held.current = false
    holdTimer.current = window.setTimeout(() => {
      held.current = true
      onChange(HOLD_ADD)
      navigator.vibrate?.([10, 40, 10])
    }, HOLD_MS)
  }
  const cancelHold = () => {
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current)
    holdTimer.current = null
  }

  const subtitle = meat.unit ? `${meat.korean} · ${meat.unit}` : meat.korean

  return (
    <li className={`row meat-row${count > 0 ? ' has-count' : ''}`}>
      <div className="row-text">
        <span className="row-title">{meat.name}</span>
        <span className="row-subtitle">{subtitle}</span>
      </div>
      <span className="meat-count" aria-live="polite" aria-label={`${count} ${meat.name}`}>
        {count}
      </span>
      <div className="stepper" role="group" aria-label={`${meat.name} pieces`}>
        <button
          className="stepper-btn"
          aria-label={`Remove one ${meat.name}`}
          disabled={count === 0}
          onClick={() => {
            tick()
            onChange(-1)
          }}
        >
          <MinusIcon />
        </button>
        <span className="stepper-divider" />
        <button
          className="stepper-btn"
          aria-label={`Add one ${meat.name}`}
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => {
            if (held.current) {
              held.current = false
              return
            }
            tick()
            onChange(1)
          }}
        >
          <PlusIcon />
        </button>
      </div>
    </li>
  )
}
