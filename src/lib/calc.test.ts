import { describe, expect, it } from 'vitest'
import { MEATS, MEATS_BY_ID } from '../data/meats'
import {
  DEFAULT_SETTINGS, macrosPerPiece, mealTotals, menuPricePerPiece, signedMoney, totalPaid,
  type Settings,
} from './calc'
import { buildShareText } from './share'

const PRICED: Settings = { aycePrice: 40, taxPct: 9.5, tipPct: 18 }

describe('meat data', () => {
  it('has unique ids and sane values', () => {
    expect(new Set(MEATS.map((m) => m.id)).size).toBe(MEATS.length)
    for (const m of MEATS) {
      expect(m.rawGrams).toBeGreaterThan(0)
      expect(m.cookedYield).toBeGreaterThan(0)
      expect(m.cookedYield).toBeLessThanOrEqual(1)
      // kcal should roughly match 4/4/9 macros (within 15%)
      const { kcal, protein, fat, carbs } = m.per100g
      const fromMacros = protein * 4 + carbs * 4 + fat * 9
      expect(Math.abs(kcal - fromMacros) / kcal).toBeLessThan(0.15)
      // menu should always cost more than grocery
      expect(m.menuPrice / m.menuGrams).toBeGreaterThan(m.groceryPerLb / 453.592)
    }
  })
})

describe('totalPaid', () => {
  it('adds tax and tip on the pre-tax price', () => {
    expect(totalPaid({ aycePrice: 40, taxPct: 10, tipPct: 20 })).toBeCloseTo(52)
  })
  it('treats blank or negative inputs as zero', () => {
    expect(totalPaid({ aycePrice: NaN, taxPct: -5, tipPct: 18 })).toBe(0)
  })
  it('is zero by default, until a price is added', () => {
    expect(totalPaid(DEFAULT_SETTINGS)).toBe(0)
  })
})

describe('mealTotals', () => {
  it('is all zeros for an empty meal', () => {
    const t = mealTotals({}, PRICED)
    expect(t.pieces).toBe(0)
    expect(t.kcal).toBe(0)
    expect(t.menuValue).toBe(0)
    expect(t.breakEven?.meat.id).toBe('brisket')
  })

  it('scales linearly with pieces', () => {
    const brisket = MEATS_BY_ID.brisket
    const t = mealTotals({ brisket: 10 }, PRICED)
    expect(t.pieces).toBe(10)
    expect(t.kcal).toBeCloseTo(macrosPerPiece(brisket).kcal * 10)
    expect(t.menuValue).toBeCloseTo(menuPricePerPiece(brisket) * 10)
  })

  it('brisket slice is about 21 kcal and $1.15 on the menu', () => {
    const b = MEATS_BY_ID.brisket
    expect(macrosPerPiece(b).kcal).toBeCloseTo(21, 0)
    expect(menuPricePerPiece(b)).toBeCloseTo(1.15, 2)
  })

  it('suggests the most-eaten meat to break even', () => {
    const t = mealTotals({ brisket: 2, ribeye: 5 }, PRICED)
    expect(t.net).toBeLessThan(0)
    expect(t.breakEven?.meat.id).toBe('ribeye')
    // eating that many more actually gets you to even
    const after = mealTotals({ brisket: 2, ribeye: 5 + t.breakEven!.pieces }, PRICED)
    expect(after.net).toBeGreaterThanOrEqual(0)
    const oneShort = mealTotals({ brisket: 2, ribeye: 4 + t.breakEven!.pieces }, PRICED)
    expect(oneShort.net).toBeLessThan(0)
  })

  it('has no break-even once ahead, or before a price is added', () => {
    expect(mealTotals({ 'short-rib': 100 }, PRICED).breakEven).toBeNull()
    expect(mealTotals({ brisket: 3 }, DEFAULT_SETTINGS).breakEven).toBeNull()
  })

  it('ignores unknown meat ids and negative counts', () => {
    const t = mealTotals({ unicorn: 5, brisket: -3 }, PRICED)
    expect(t.pieces).toBe(0)
  })
})

describe('signedMoney', () => {
  it('formats signs and avoids −$0.00', () => {
    expect(signedMoney(3.456)).toBe('+$3.46')
    expect(signedMoney(-2)).toBe('−$2.00')
    expect(signedMoney(-0.001)).toBe('+$0.00')
  })
})

describe('buildShareText', () => {
  it('produces a structured report once a price is added', () => {
    const text = buildShareText({ brisket: 20, 'pork-belly': 10 }, PRICED, 'https://kbbq.example')
    expect(text).toContain('🥩 KBBQ Damage Report')
    expect(text).toMatch(/❌ −\$\d+\.\d\d: ate \$\d+\.\d\d of menu meat for \$51\.00/)
    expect(text).toContain('more pieces of Brisket to break even')
    expect(text).toContain('🍖 20 Brisket · 10 Pork Belly')
    expect(text).toContain('protein')
    expect(text).toContain('AYCE $40.00 + 9.5% tax + 18% tip')
    expect(text).toContain('Estimates only · https://kbbq.example')
  })

  it('shows menu value instead of a verdict when no price is set', () => {
    const text = buildShareText({ ribeye: 4 }, DEFAULT_SETTINGS)
    expect(text).toContain('💵 Menu value $8.99')
    expect(text).not.toContain('break even')
    expect(text).not.toContain('AYCE')
  })

  it('handles an empty meal', () => {
    expect(buildShareText({}, PRICED)).toContain('Nothing logged yet.')
  })
})
