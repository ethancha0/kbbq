import { useEffect, useReducer, useState } from 'react'
import { DEFAULT_SETTINGS, type Counts, type Settings } from '../lib/calc'
import { settingsFromSearch, stripPriceParams } from '../lib/link'

export interface State {
  counts: Counts
  settings: Settings
}

export type Action =
  | { type: 'add-pieces'; meatId: string; delta: number }
  | { type: 'set-settings'; settings: Partial<Settings> }
  | { type: 'new-meal' }

const STORAGE_KEY = 'kbbq-calc:v3'
/**
 * Earlier formats, read once so nobody loses a meal in progress. v1 started
 * everyone at an assumed $40 price, so the AYCE price is never carried over:
 * only the counts and the tax / tip percentages.
 */
const LEGACY_KEYS = ['kbbq-calc:v2', 'kbbq-calc:v1']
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
      // A new meal may be a different spot: clear the price so the app asks again.
      return { counts: {}, settings: { ...state.settings, aycePrice: 0 } }
  }
}

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback
}

function cleanCounts(v: unknown): Counts {
  if (!v || typeof v !== 'object') return {}
  const out: Counts = {}
  for (const [k, c] of Object.entries(v)) if (typeof c === 'number' && c > 0) out[k] = c
  return out
}

interface Saved {
  counts?: unknown
  settings?: Partial<Settings>
  // v1 only
  people?: { id: string; counts: unknown }[]
  activeId?: string
}

/** Pure so it can be tested: read saved state through the given storage functions. */
export function loadState(get: (key: string) => string | null, remove: (key: string) => void): State {
  try {
    const raw = get(STORAGE_KEY)
    if (raw) {
      const s = JSON.parse(raw) as Saved
      return {
        counts: cleanCounts(s.counts),
        settings: {
          aycePrice: num(s.settings?.aycePrice, 0),
          taxPct: num(s.settings?.taxPct, DEFAULT_SETTINGS.taxPct),
          tipPct: num(s.settings?.tipPct, DEFAULT_SETTINGS.tipPct),
        },
      }
    }
    for (const key of LEGACY_KEYS) {
      const legacy = get(key)
      if (!legacy) continue
      remove(key)
      const s = JSON.parse(legacy) as Saved
      const counts = s.people
        ? (s.people.find((p) => p.id === s.activeId) ?? s.people[0])?.counts
        : s.counts
      return {
        counts: cleanCounts(counts),
        settings: {
          aycePrice: 0,
          taxPct: num(s.settings?.taxPct, DEFAULT_SETTINGS.taxPct),
          tipPct: num(s.settings?.tipPct, DEFAULT_SETTINGS.tipPct),
        },
      }
    }
  } catch {
    // Corrupt storage: start fresh.
  }
  return freshState()
}

function load(): State {
  try {
    return loadState(
      (k) => localStorage.getItem(k),
      (k) => localStorage.removeItem(k),
    )
  } catch {
    return freshState()
  }
}

/** Saved state, with any ?price= / ?tax= / ?tip= from the link applied on top. */
function init(): State {
  const state = load()
  const fromLink = settingsFromSearch(window.location.search)
  return { ...state, settings: { ...state.settings, ...fromLink } }
}

export function useStore() {
  const [state, dispatch] = useReducer(reducer, undefined, init)
  // Price that came from the link, if any, so the UI can say so once.
  const [linkPrice] = useState(() => settingsFromSearch(window.location.search).aycePrice ?? null)

  useEffect(() => {
    const clean = stripPriceParams(new URL(window.location.href))
    if (clean !== null) window.history.replaceState(null, '', clean)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Private mode / storage full: the app still works, it just won't persist.
    }
  }, [state])
  return [state, dispatch, linkPrice] as const
}
