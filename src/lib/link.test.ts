import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from './calc'
import { priceLink, settingsFromSearch, stripPriceParams } from './link'

describe('settingsFromSearch', () => {
  it('reads price, tax and tip', () => {
    expect(settingsFromSearch('?price=40&tax=7.75&tip=15')).toEqual({ aycePrice: 40, taxPct: 7.75, tipPct: 15 })
  })
  it('reads just the price', () => {
    expect(settingsFromSearch('?price=38.99')).toEqual({ aycePrice: 38.99 })
  })
  it('tolerates $ and % that people type by hand', () => {
    expect(settingsFromSearch('?price=$40&tip=20%25')).toEqual({ aycePrice: 40, tipPct: 20 })
  })
  it('ignores junk, negatives, zero and absurd values', () => {
    expect(settingsFromSearch('?price=abc&tax=-1&tip=999')).toEqual({})
    expect(settingsFromSearch('?price=0')).toEqual({})
    expect(settingsFromSearch('?price=100000')).toEqual({})
    expect(settingsFromSearch('')).toEqual({})
  })
  it('allows 0% tip', () => {
    expect(settingsFromSearch('?price=30&tip=0')).toEqual({ aycePrice: 30, tipPct: 0 })
  })
})

describe('priceLink', () => {
  it('is just the origin without a price', () => {
    expect(priceLink('https://k.app', DEFAULT_SETTINGS)).toBe('https://k.app')
  })
  it('includes only the price when tax and tip are defaults', () => {
    expect(priceLink('https://k.app', { ...DEFAULT_SETTINGS, aycePrice: 40 })).toBe('https://k.app/?price=40')
  })
  it('includes tax and tip when changed', () => {
    expect(priceLink('https://k.app', { aycePrice: 40, taxPct: 7.75, tipPct: 15 }))
      .toBe('https://k.app/?price=40&tax=7.75&tip=15')
  })
  it('round-trips', () => {
    const s = { aycePrice: 42.5, taxPct: 7.75, tipPct: 0 }
    const url = new URL(priceLink('https://k.app', s))
    expect(settingsFromSearch(url.search)).toEqual(s)
  })
})

describe('stripPriceParams', () => {
  it('removes price params and keeps others', () => {
    expect(stripPriceParams(new URL('https://k.app/?price=40&tax=8&utm=x#a'))).toBe('/?utm=x#a')
  })
  it('returns null when there is nothing to strip', () => {
    expect(stripPriceParams(new URL('https://k.app/'))).toBeNull()
  })
})
