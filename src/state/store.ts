import { useEffect, useReducer } from 'react'
import { DEFAULT_SETTINGS, type Person, type Settings } from '../lib/calc'

export interface State {
  people: Person[]
  activeId: string
  settings: Settings
}

export type Action =
  | { type: 'add-pieces'; meatId: string; delta: number }
  | { type: 'add-person' }
  | { type: 'select-person'; id: string }
  | { type: 'rename-person'; id: string; name: string }
  | { type: 'remove-person'; id: string }
  | { type: 'set-settings'; settings: Partial<Settings> }
  | { type: 'new-meal' }

const STORAGE_KEY = 'kbbq-calc:v1'
const MAX_PIECES = 999

const newId = () => Math.random().toString(36).slice(2, 10)

function freshState(settings: Settings = DEFAULT_SETTINGS): State {
  const me: Person = { id: newId(), name: 'Me', counts: {} }
  return { people: [me], activeId: me.id, settings }
}

function nextName(people: Person[]): string {
  const taken = new Set(people.map((p) => p.name))
  for (let i = people.length + 1; ; i++) {
    const name = `Person ${i}`
    if (!taken.has(name)) return name
  }
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'add-pieces':
      return {
        ...state,
        people: state.people.map((p) => {
          if (p.id !== state.activeId) return p
          const current = p.counts[action.meatId] ?? 0
          const next = Math.min(MAX_PIECES, Math.max(0, current + action.delta))
          return { ...p, counts: { ...p.counts, [action.meatId]: next } }
        }),
      }
    case 'add-person': {
      const person: Person = { id: newId(), name: nextName(state.people), counts: {} }
      return { ...state, people: [...state.people, person], activeId: person.id }
    }
    case 'select-person':
      return { ...state, activeId: action.id }
    case 'rename-person': {
      const name = action.name.trim().slice(0, 20)
      if (!name) return state
      return {
        ...state,
        people: state.people.map((p) => (p.id === action.id ? { ...p, name } : p)),
      }
    }
    case 'remove-person': {
      if (state.people.length <= 1) return state
      const people = state.people.filter((p) => p.id !== action.id)
      const activeId = state.activeId === action.id ? people[0].id : state.activeId
      return { ...state, people, activeId }
    }
    case 'set-settings':
      return { ...state, settings: { ...state.settings, ...action.settings } }
    case 'new-meal':
      // Keep the price settings and everyone's names; zero out the counts.
      return {
        ...state,
        people: state.people.map((p) => ({ ...p, counts: {} })),
      }
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return freshState()
    const s = JSON.parse(raw) as State
    if (!Array.isArray(s.people) || s.people.length === 0) return freshState()
    const activeId = s.people.some((p) => p.id === s.activeId) ? s.activeId : s.people[0].id
    return { people: s.people, activeId, settings: { ...DEFAULT_SETTINGS, ...s.settings } }
  } catch {
    return freshState()
  }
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
