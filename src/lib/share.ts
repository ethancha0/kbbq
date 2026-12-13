import { MEATS_BY_ID } from '../data/meats'
import {
  grams, kcal, mealTotals, money, moreOf, signedMoney,
  type Counts, type Settings,
} from './calc'

function pct(n: number): string {
  return `${Math.round((n || 0) * 10) / 10}%`
}

/** Plain-text report that reads well in iMessage, WhatsApp, Discord, etc. */
export function buildShareText(counts: Counts, settings: Settings, url?: string): string {
  const t = mealTotals(counts, settings)
  const lines: string[] = ['🥩 KBBQ Damage Report', '']

  if (t.pieces === 0) {
    lines.push('Nothing logged yet.')
  } else {
    if (t.paid > 0) {
      const icon = t.net >= 0 ? '✅' : '❌'
      lines.push(`${icon} ${signedMoney(t.net)}: ate ${money(t.menuValue)} of menu meat for ${money(t.paid)}`)
      if (t.breakEven) lines.push(`${moreOf(t.breakEven.pieces, t.breakEven.meat)} to break even`)
    } else {
      lines.push(`💵 Menu value ${money(t.menuValue)}`)
    }
    lines.push('')

    const eaten = Object.entries(counts)
      .filter(([id, c]) => c > 0 && MEATS_BY_ID[id])
      .sort((a, b) => b[1] - a[1])
      .map(([id, c]) => `${c} ${MEATS_BY_ID[id].name}`)
    lines.push(`🍖 ${eaten.join(' · ')}`)
    lines.push(`🔥 ≈${kcal(t.kcal)} kcal`)
    lines.push(`💪 ${grams(t.protein)} protein · ${grams(t.fat)} fat · ${grams(t.carbs)} carbs`)
    lines.push(`🛒 Grocery value ≈${money(t.groceryValue)}`)
    if (t.paid > 0) {
      lines.push('')
      lines.push(
        `AYCE ${money(settings.aycePrice || 0)} + ${pct(settings.taxPct)} tax + ${pct(settings.tipPct)} tip`,
      )
    }
  }

  lines.push('')
  lines.push(url ? `Estimates only · ${url}` : 'Estimates only')
  return lines.join('\n')
}
