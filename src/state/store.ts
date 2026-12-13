import { useEffect, useReducer } from 'react'
import { DEFAULT_SETTINGS, type Counts, type Settings } from '../lib/calc'

export interface State {
  counts: Counts
  settings: Settings
}

export type Action =
  | { type: 'add-pieces'; meatId: string; delta: number }
  | { type: 'set-settings'; settings: Partial<Settings> }
  | { type: 'new-meal' }

const STORAGE_KEY = 'kbbq-calc:v2'
/** Earlier multi-person format; read once so nobody loses a meal in progress. */
const LEGACY_KEY = 'kbbq-calc:v1'
const MAX_PIECES = 999

const freshState = (): State => ({ counts: {}, settings: DEFAULT_SETTINGS })

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add-pieces': {
      const current = state.counts[action.meatId] ?? 0
      const next = Math.min(MAX_PIECES, Math.max(0, current + action.delta))
      return { ...state, counts: { ...state.counts, [action.meatId]: next } }
    }
    case 'set-settings':
      return { ...state, settings: { ...state.settings, ...action.settings } }
    case 'new-meal':
      // Keep the price; most people go back to the same spot.
      return { ...state, counts: {} }
  }
}

function sanitize(s: Partial<State> | null | undefined): State {
  if (!s || typeof s !== 'object') return freshState()
  return {
    counts: s.counts && typeof s.counts === 'object' ? s.counts : {},
    settings: { ...DEFAULT_SETTINGS, ...s.settings },
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return sanitize(JSON.parse(raw))

    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const old = JSON.parse(legacy) as {
        people?: { id: string; counts: Counts }[]
        activeId?: string
        settings?: Settings
      }
      const person = old.people?.find((p) => p.id === old.activeId) ?? old.people?.[0]
      localStorage.removeItem(LEGACY_KEY)
      return sanitize({ counts: person?.counts, settings: old.settings })
    }
  } catch {
    // Corrupt storage: start fresh.
  }
  return freshState()
}

export function useStore() {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Private mode / storage full: the app still works, it just won't persist.
    }
  }, [state])
  return [state, dispatch] as const
}
