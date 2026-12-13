import { MEATS, MEATS_BY_ID, type Meat } from '../data/meats'

export interface Settings {
  /** AYCE price per person, before tax and tip. */
  aycePrice: number
  taxPct: number
  tipPct: number
}

export interface Person {
  id: string
  name: string
  /** meat id → pieces eaten */
  counts: Record<string, number>
}

export interface Macros {
  kcal: number
  protein: number
  fat: number
  carbs: number
}

export interface BreakEven {
  meat: Meat
  pieces: number
}

export interface PersonTotals extends Macros {
  pieces: number
  menuValue: number
  groceryValue: number
  paid: number
  /** menuValue − paid. Positive means you came out ahead. */
  net: number
  /** Only set while you're behind. */
  breakEven: BreakEven | null
}

export const DEFAULT_SETTINGS: Settings = { aycePrice: 40, taxPct: 9.5, tipPct: 18 }

/** Default suggestion when nothing has been eaten yet. */
const FALLBACK_BREAK_EVEN_MEAT = 'brisket'

export function menuPricePerPiece(meat: Meat): number {
  return (meat.menuPrice / meat.menuGrams) * meat.rawGrams
}

export function groceryPricePerPiece(meat: Meat): number {
  return (meat.groceryPerLb / 453.592) * meat.rawGrams
}

export function macrosPerPiece(meat: Meat): Macros {
  const cookedGrams = meat.rawGrams * meat.cookedYield
  const f = cookedGrams / 100
  return {
    kcal: meat.per100g.kcal * f,
    protein: meat.per100g.protein * f,
    fat: meat.per100g.fat * f,
    carbs: meat.per100g.carbs * f,
  }
}

/** What one person actually pays: tax on the price, tip on the pre-tax price. */
export function paidPerPerson(s: Settings): number {
  const price = Math.max(0, s.aycePrice || 0)
  const tax = Math.max(0, s.taxPct || 0) / 100
  const tip = Math.max(0, s.tipPct || 0) / 100
  return price * (1 + tax + tip)
}

function mostEatenMeat(counts: Record<string, number>): Meat {
  let best: Meat | null = null
  let bestCount = 0
  for (const meat of MEATS) {
    const c = counts[meat.id] ?? 0
    if (c > bestCount) {
      best = meat
      bestCount = c
    }
  }
  return best ?? MEATS_BY_ID[FALLBACK_BREAK_EVEN_MEAT]
}

export function personTotals(person: Person, settings: Settings): PersonTotals {
  const t = { pieces: 0, kcal: 0, protein: 0, fat: 0, carbs: 0, menuValue: 0, groceryValue: 0 }
  for (const [id, count] of Object.entries(person.counts)) {
    const meat = MEATS_BY_ID[id]
    if (!meat || count <= 0) continue
    const m = macrosPerPiece(meat)
    t.pieces += count
    t.kcal += m.kcal * count
    t.protein += m.protein * count
    t.fat += m.fat * count
    t.carbs += m.carbs * count
    t.menuValue += menuPricePerPiece(meat) * count
    t.groceryValue += groceryPricePerPiece(meat) * count
  }
  const paid = paidPerPerson(settings)
  const net = t.menuValue - paid
  let breakEven: BreakEven | null = null
  if (paid > 0 && net < 0) {
    const meat = mostEatenMeat(person.counts)
    breakEven = { meat, pieces: Math.ceil(-net / menuPricePerPiece(meat)) }
  }
  return { ...t, paid, net, breakEven }
}

// ── Formatting ───────────────────────────────────────────────────────

export function money(n: number): string {
  return `$${Math.abs(n).toFixed(2)}`
}

export function signedMoney(n: number): string {
  const r = Math.round(n * 100) / 100
  return `${r < 0 ? '−' : '+'}${money(r)}`
}

export function kcal(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}

export function grams(n: number): string {
  return `${Math.round(n)} g`
}

/** "20 more pieces of Brisket", "3 more bites of Bulgogi" */
export function moreOf(n: number, meat: Meat): string {
  const [one, many] =
    meat.unit === 'per bite' ? ['bite', 'bites']
    : meat.unit === 'per bone section' ? ['section', 'sections']
    : ['piece', 'pieces']
  return `${n} more ${n === 1 ? one : many} of ${meat.name}`
}
