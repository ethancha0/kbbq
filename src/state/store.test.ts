import { describe, expect, it } from 'vitest'
import { loadState, reducer } from './store'

function storage(data: Record<string, string>) {
  const removed: string[] = []
  return {
    get: (k: string) => data[k] ?? null,
    remove: (k: string) => removed.push(k),
    removed,
  }
}

describe('loadState', () => {
  it('starts with no price', () => {
    const s = storage({})
    expect(loadState(s.get, s.remove).settings.aycePrice).toBe(0)
  })

  it('never carries over the old assumed $40 from v1, but keeps the counts', () => {
    const s = storage({
      'kbbq-calc:v1': JSON.stringify({
        people: [{ id: 'a', name: 'Me', counts: { brisket: 3 } }, { id: 'b', name: 'Sam', counts: { ribeye: 2 } }],
        activeId: 'b',
        settings: { aycePrice: 40, taxPct: 10, tipPct: 20 },
      }),
    })
    const state = loadState(s.get, s.remove)
    expect(state.counts).toEqual({ ribeye: 2 })
    expect(state.settings).toEqual({ aycePrice: 0, taxPct: 10, tipPct: 20 })
    expect(s.removed).toEqual(['kbbq-calc:v1'])
  })

  it('drops the price from v2 too', () => {
    const s = storage({
      'kbbq-calc:v2': JSON.stringify({ counts: { brisket: 5 }, settings: { aycePrice: 40, taxPct: 9.5, tipPct: 18 } }),
    })
    const state = loadState(s.get, s.remove)
    expect(state.counts).toEqual({ brisket: 5 })
    expect(state.settings.aycePrice).toBe(0)
  })

  it('keeps a price the user entered in the current version', () => {
    const s = storage({
      'kbbq-calc:v3': JSON.stringify({ counts: { brisket: 1 }, settings: { aycePrice: 36, taxPct: 7.75, tipPct: 15 } }),
    })
    expect(loadState(s.get, s.remove).settings).toEqual({ aycePrice: 36, taxPct: 7.75, tipPct: 15 })
  })

  it('survives corrupt or odd data', () => {
    expect(loadState(storage({ 'kbbq-calc:v3': '{nope' }).get, () => {}).counts).toEqual({})
    const s = storage({
      'kbbq-calc:v3': JSON.stringify({ counts: { brisket: -2, ribeye: 'x', squid: 4 }, settings: { aycePrice: null } }),
    })
    const state = loadState(s.get, s.remove)
    expect(state.counts).toEqual({ squid: 4 })
    expect(state.settings.aycePrice).toBe(0)
  })
})

describe('reducer', () => {
  it('New Meal clears counts and the price, keeps tax and tip', () => {
    const next = reducer(
      { counts: { brisket: 9 }, settings: { aycePrice: 40, taxPct: 8, tipPct: 20 } },
      { type: 'new-meal' },
    )
    expect(next).toEqual({ counts: {}, settings: { aycePrice: 0, taxPct: 8, tipPct: 20 } })
  })

  it('never goes below zero pieces', () => {
    const next = reducer({ counts: { brisket: 1 }, settings: { aycePrice: 0, taxPct: 0, tipPct: 0 } },
      { type: 'add-pieces', meatId: 'brisket', delta: -5 })
    expect(next.counts.brisket).toBe(0)
  })
})
