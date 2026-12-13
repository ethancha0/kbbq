import { describe, expect, it } from 'vitest'
import { MEATS, MEATS_BY_ID } from '../data/meats'
import {
  DEFAULT_SETTINGS, macrosPerPiece, menuPricePerPiece, paidPerPerson,
  personTotals, signedMoney, type Person,
} from './calc'
import { buildShareText } from './share'

const person = (counts: Record<string, number>, name = 'Me'): Person => ({ id: name, name, counts })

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

describe('paidPerPerson', () => {
  it('adds tax and tip on the pre-tax price', () => {
    expect(paidPerPerson({ aycePrice: 40, taxPct: 10, tipPct: 20 })).toBeCloseTo(52)
  })
  it('treats blank or negative inputs as zero', () => {
    expect(paidPerPerson({ aycePrice: NaN, taxPct: -5, tipPct: 18 })).toBe(0)
  })
})

describe('personTotals', () => {
  it('is all zeros for an empty person', () => {
    const t = personTotals(person({}), DEFAULT_SETTINGS)
    expect(t.pieces).toBe(0)
    expect(t.kcal).toBe(0)
    expect(t.menuValue).toBe(0)
    expect(t.breakEven?.meat.id).toBe('brisket')
  })

  it('scales linearly with pieces', () => {
    const brisket = MEATS_BY_ID.brisket
    const t = personTotals(person({ brisket: 10 }), DEFAULT_SETTINGS)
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
    const t = personTotals(person({ brisket: 2, ribeye: 5 }), DEFAULT_SETTINGS)
    expect(t.net).toBeLessThan(0)
    expect(t.breakEven?.meat.id).toBe('ribeye')
    // eating that many more actually gets you to even
    const after = personTotals(person({ brisket: 2, ribeye: 5 + t.breakEven!.pieces }), DEFAULT_SETTINGS)
    expect(after.net).toBeGreaterThanOrEqual(0)
    const oneShort = personTotals(person({ brisket: 2, ribeye: 4 + t.breakEven!.pieces }), DEFAULT_SETTINGS)
    expect(oneShort.net).toBeLessThan(0)
  })

  it('has no break-even once ahead, or when nothing was paid', () => {
    expect(personTotals(person({ 'short-rib': 100 }), DEFAULT_SETTINGS).breakEven).toBeNull()
    expect(personTotals(person({}), { ...DEFAULT_SETTINGS, aycePrice: 0 }).breakEven).toBeNull()
  })

  it('ignores unknown meat ids and negative counts', () => {
    const t = personTotals(person({ unicorn: 5, brisket: -3 }), DEFAULT_SETTINGS)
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
  it('produces a structured report for a group', () => {
    const text = buildShareText(
      [person({ brisket: 30, 'pork-belly': 10 }, 'Ethan'), person({ ribeye: 4 }, 'Sam'), person({}, 'Jo')],
      DEFAULT_SETTINGS,
      'https://kbbq.example',
    )
    expect(text).toContain('🥩 KBBQ Damage Report')
    expect(text).toContain('AYCE $40.00 + 9.5% tax + 18% tip = $51.00 each')
    expect(text).toContain('👤 Ethan: ')
    expect(text).toContain('30 Brisket · 10 Pork Belly')
    expect(text).toContain('more pieces of Ribeye to break even')
    expect(text).toContain('👤 Jo: nothing logged')
    expect(text).toContain('🏆 Best value: Ethan')
    expect(text).toContain('Estimates only · https://kbbq.example')
  })

  it('skips the table summary for one person', () => {
    const text = buildShareText([person({ brisket: 5 })], DEFAULT_SETTINGS)
    expect(text).not.toContain('🏆')
  })
})
