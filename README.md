# KBBQ Calculator

Count every slice of meat you eat at Korean BBQ (one tap = one slice, not a plate) and see:

- **Calories and protein** (plus fat and carbs)
- **Whether you got your money's worth**: once you add what you paid per person (plus tax and tip), it compares that with the à la carte menu value of what you ate, with a grocery-price comparison as a second line
- **How many more slices to break even**, based on the meat you've eaten most

One person per phone. Hold **+** to add 5. Everything is saved on the device, and **Share** produces a structured report for the group chat.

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
