// Meat reference data for LA / Orange County Korean BBQ.
//
// Everything here is a rough estimate. Numbers are meant to be "close enough
// to be useful", not exact. Update PRICES_AS_OF whenever prices are revised.
//
// Units
//   rawGrams      raw weight of one piece as it comes off the plate
//                 (for bone-in cuts, the edible part only)
//   cookedYield   cooked weight / raw weight (fat renders, water cooks off)
//   per100g       nutrition per 100 g of COOKED meat (USDA-based estimates)
//   menuPrice     typical LA/OC à la carte price for one order
//   menuGrams     raw grams in that one à la carte order
//   groceryPerLb  typical LA/OC Korean-market price per pound, raw

export const PRICES_AS_OF = '2026-12'

export type Category = 'Beef' | 'Pork' | 'Other'

export interface Meat {
  id: string
  name: string
  category: Category
  /** Shown on the row when "piece" needs explaining (e.g. bulgogi bites). */
  unit?: string
  rawGrams: number
  cookedYield: number
  per100g: { kcal: number; protein: number; fat: number; carbs: number }
  menuPrice: number
  menuGrams: number
  groceryPerLb: number
}

export const MEATS: Meat[] = [
  // ── Beef ──────────────────────────────────────────────────────────
  {
    id: 'brisket', name: 'Brisket', category: 'Beef',
    rawGrams: 10, cookedYield: 0.7,
    per100g: { kcal: 300, protein: 24, fat: 22, carbs: 0 },
    menuPrice: 26, menuGrams: 227, groceryPerLb: 13,
  },
  {
    id: 'beef-belly', name: 'Beef Belly', category: 'Beef',
    rawGrams: 10, cookedYield: 0.62,
    per100g: { kcal: 380, protein: 18, fat: 34, carbs: 0 },
    menuPrice: 24, menuGrams: 227, groceryPerLb: 9,
  },
  {
    id: 'ribeye', name: 'Ribeye', category: 'Beef',
    rawGrams: 15, cookedYield: 0.72,
    per100g: { kcal: 290, protein: 24, fat: 21, carbs: 0 },
    menuPrice: 34, menuGrams: 227, groceryPerLb: 16,
  },
  {
    id: 'short-rib', name: 'Boneless Short Rib', category: 'Beef',
    rawGrams: 20, cookedYield: 0.7,
    per100g: { kcal: 420, protein: 23, fat: 36, carbs: 0 },
    menuPrice: 38, menuGrams: 227, groceryPerLb: 20,
  },
  {
    id: 'la-galbi', name: 'Marinated Galbi', category: 'Beef',
    unit: 'per bone section',
    rawGrams: 25, cookedYield: 0.72,
    per100g: { kcal: 380, protein: 20, fat: 30, carbs: 8 },
    menuPrice: 36, menuGrams: 255, groceryPerLb: 14,
  },
  {
    id: 'bulgogi', name: 'Bulgogi', category: 'Beef',
    unit: 'per bite',
    rawGrams: 15, cookedYield: 0.75,
    per100g: { kcal: 230, protein: 24, fat: 12, carbs: 8 },
    menuPrice: 22, menuGrams: 227, groceryPerLb: 12,
  },
  {
    id: 'tongue', name: 'Beef Tongue', category: 'Beef',
    rawGrams: 8, cookedYield: 0.75,
    per100g: { kcal: 280, protein: 19, fat: 22, carbs: 0 },
    menuPrice: 30, menuGrams: 227, groceryPerLb: 20,
  },
  {
    id: 'gopchang', name: 'Beef Intestine', category: 'Beef',
    unit: 'per bite',
    rawGrams: 10, cookedYield: 0.55,
    per100g: { kcal: 280, protein: 14, fat: 25, carbs: 0 },
    menuPrice: 30, menuGrams: 227, groceryPerLb: 8,
  },

  // ── Pork ──────────────────────────────────────────────────────────
  {
    id: 'pork-belly', name: 'Pork Belly', category: 'Pork',
    rawGrams: 20, cookedYield: 0.6,
    per100g: { kcal: 450, protein: 17, fat: 42, carbs: 0 },
    menuPrice: 26, menuGrams: 227, groceryPerLb: 8,
  },
  {
    id: 'pork-jowl', name: 'Pork Jowl', category: 'Pork',
    rawGrams: 12, cookedYield: 0.65,
    per100g: { kcal: 330, protein: 20, fat: 28, carbs: 0 },
    menuPrice: 26, menuGrams: 227, groceryPerLb: 10,
  },
  {
    id: 'pork-neck', name: 'Pork Neck', category: 'Pork',
    rawGrams: 20, cookedYield: 0.7,
    per100g: { kcal: 270, protein: 23, fat: 19, carbs: 0 },
    menuPrice: 24, menuGrams: 227, groceryPerLb: 7,
  },
  {
    id: 'spicy-pork', name: 'Spicy Pork', category: 'Pork',
    unit: 'per bite',
    rawGrams: 15, cookedYield: 0.72,
    per100g: { kcal: 260, protein: 21, fat: 15, carbs: 10 },
    menuPrice: 22, menuGrams: 227, groceryPerLb: 7,
  },

  // ── Other ─────────────────────────────────────────────────────────
  {
    id: 'spicy-chicken', name: 'Spicy Chicken', category: 'Other',
    rawGrams: 20, cookedYield: 0.75,
    per100g: { kcal: 230, protein: 24, fat: 11, carbs: 8 },
    menuPrice: 22, menuGrams: 227, groceryPerLb: 5,
  },
  {
    id: 'shrimp', name: 'Shrimp', category: 'Other',
    rawGrams: 12, cookedYield: 0.85,
    per100g: { kcal: 100, protein: 24, fat: 0.3, carbs: 0.2 },
    menuPrice: 24, menuGrams: 227, groceryPerLb: 12,
  },
  {
    id: 'squid', name: 'Squid', category: 'Other',
    rawGrams: 12, cookedYield: 0.75,
    per100g: { kcal: 130, protein: 22, fat: 2, carbs: 4 },
    menuPrice: 22, menuGrams: 227, groceryPerLb: 8,
  },
]

export const CATEGORIES: Category[] = ['Beef', 'Pork', 'Other']

export const MEATS_BY_ID: Record<string, Meat> = Object.fromEntries(
  MEATS.map((m) => [m.id, m]),
)
