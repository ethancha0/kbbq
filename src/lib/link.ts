import { DEFAULT_SETTINGS, type Settings } from './calc'

// Price can be shared in the URL so a whole table starts with the same price:
//   https://example.com/?price=40
//   https://example.com/?price=40&tax=7.75&tip=15

const LIMITS = { price: 500, tax: 30, tip: 50 }

function parse(raw: string | null, max: number): number | undefined {
  if (raw == null) return undefined
  const n = parseFloat(raw.replace(/[$%\s]/g, ''))
  if (!Number.isFinite(n) || n < 0 || n > max) return undefined
  return Math.round(n * 100) / 100
}

/** Settings found in a URL's query string. Invalid or missing values are left out. */
export function settingsFromSearch(search: string): Partial<Settings> {
  const q = new URLSearchParams(search)
  const out: Partial<Settings> = {}
  const price = parse(q.get('price'), LIMITS.price)
  const tax = parse(q.get('tax'), LIMITS.tax)
  const tip = parse(q.get('tip'), LIMITS.tip)
  if (price !== undefined && price > 0) out.aycePrice = price
  if (tax !== undefined) out.taxPct = tax
  if (tip !== undefined) out.tipPct = tip
  return out
}

/** Link that opens the app with this price filled in. Tax and tip only if changed. */
export function priceLink(origin: string, s: Settings): string {
  if (!(s.aycePrice > 0)) return origin
  const q = new URLSearchParams({ price: String(s.aycePrice) })
  if (s.taxPct !== DEFAULT_SETTINGS.taxPct) q.set('tax', String(s.taxPct || 0))
  if (s.tipPct !== DEFAULT_SETTINGS.tipPct) q.set('tip', String(s.tipPct || 0))
  return `${origin}/?${q}`
}

/** Remove the price params from the address bar so a reload doesn't undo later edits. */
export function stripPriceParams(url: URL): string | null {
  let changed = false
  for (const key of ['price', 'tax', 'tip']) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key)
      changed = true
    }
  }
  return changed ? `${url.pathname}${url.search}${url.hash}` : null
}
