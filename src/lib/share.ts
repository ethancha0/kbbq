import { MEATS_BY_ID } from '../data/meats'
import {
  grams, kcal, money, moreOf, paidPerPerson, personTotals, signedMoney,
  type Person, type Settings,
} from './calc'

function pct(n: number): string {
  return `${Math.round((n || 0) * 10) / 10}%`
}

/** Plain-text report that reads well in iMessage, WhatsApp, Discord, etc. */
export function buildShareText(people: Person[], settings: Settings, url?: string): string {
  const paid = paidPerPerson(settings)
  const lines: string[] = ['🥩 KBBQ Damage Report']
  lines.push(
    `AYCE ${money(settings.aycePrice || 0)} + ${pct(settings.taxPct)} tax + ${pct(settings.tipPct)} tip = ${money(paid)} each`,
  )

  const rows = people.map((p) => ({ person: p, t: personTotals(p, settings) }))

  for (const { person, t } of rows) {
    lines.push('')
    if (t.pieces === 0) {
      lines.push(`👤 ${person.name}: nothing logged`)
      continue
    }
    const verdict = t.net >= 0 ? `✅ ${signedMoney(t.net)}` : `❌ ${signedMoney(t.net)}`
    lines.push(`👤 ${person.name}: ${verdict}`)

    const eaten = Object.entries(person.counts)
      .filter(([id, c]) => c > 0 && MEATS_BY_ID[id])
      .sort((a, b) => b[1] - a[1])
      .map(([id, c]) => `${c} ${MEATS_BY_ID[id].name}`)
    lines.push(`   ${eaten.join(' · ')}`)
    lines.push(
      `   ≈${kcal(t.kcal)} kcal · ${grams(t.protein)} protein · ${grams(t.fat)} fat · ${grams(t.carbs)} carbs`,
    )
    lines.push(`   Menu value ${money(t.menuValue)} · Grocery ≈${money(t.groceryValue)}`)
    if (t.breakEven) {
      lines.push(`   ${moreOf(t.breakEven.pieces, t.breakEven.meat)} to break even`)
    }
  }

  const eaters = rows.filter((r) => r.t.pieces > 0)
  if (eaters.length > 1) {
    const topValue = eaters.reduce((a, b) => (b.t.net > a.t.net ? b : a))
    const topProtein = eaters.reduce((a, b) => (b.t.protein > a.t.protein ? b : a))
    const menu = eaters.reduce((s, r) => s + r.t.menuValue, 0)
    const totalPaid = eaters.reduce((s, r) => s + r.t.paid, 0)
    lines.push('')
    lines.push(`🏆 Best value: ${topValue.person.name} (${signedMoney(topValue.t.net)})`)
    lines.push(`💪 Most protein: ${topProtein.person.name} (${grams(topProtein.t.protein)})`)
    lines.push(`🧾 Table: ${money(menu)} of meat for ${money(totalPaid)} (${signedMoney(menu - totalPaid)})`)
  }

  lines.push('')
  lines.push(url ? `Estimates only · ${url}` : 'Estimates only')
  return lines.join('\n')
}
