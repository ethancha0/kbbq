# KBBQ Calculator

Count how many pieces of each meat you ate at Korean BBQ and see:

- **Calories and protein** (plus fat and carbs)
- **Whether you got your money's worth**: the à la carte menu value of what you ate compared with what you paid (AYCE price + tax + tip), with a grocery-price comparison as a second line
- **How many more pieces to break even**, based on the meat you've eaten most

Works for a whole table: add people, tap a name to switch, tap it again to rename. Hold **+** to add 5. Everything is saved on the device, and **Share** produces a structured report for the group chat.

## Data

All meat data lives in [`src/data/meats.ts`](src/data/meats.ts): raw grams per piece, cooked yield, nutrition per 100 g cooked (USDA-based estimates), typical LA / OC à la carte price and Korean-market grocery price. These are rough estimates. Update `PRICES_AS_OF` when you revise prices.

## Develop

```bash
npm install
npm run dev
npm test
npm run build
```

## Deploy

Import the repo in Vercel. It detects Vite automatically (build `npm run build`, output `dist`).
