// Single source of truth for ticket prices. Update this file (and only
// this file) when prices or their dates change — the landing page, the
// OG metadata and every admin form / API route that accepts a price
// derive from here so they can't drift out of sync.

export interface PriceOption {
  label: string;
  price: number;
}

// Every option is on sale at the same time, until SALE_CUTOFF.
export const PRICE_OPTIONS: PriceOption[] = [
  { label: "cineclub", price: 5000 },
  { label: "rizoma", price: 8000 },
  { label: "cineclub + rizoma", price: 10000 },
];

// Online sale closes when the doors open: 21:00 Buenos Aires, Oct 31.
// From then on the landing only points to the taquilla.
export const SALE_CUTOFF = new Date("2026-11-01T00:00:00Z");

// Prices only available from the admin (special discounts, etc.). They
// are accepted by the sales forms and API but never shown on the landing
// page, so they don't belong in PRICE_OPTIONS.
export const ADMIN_ONLY_PRICES = [6500];

export const VALID_PRICES = [
  0,
  ...ADMIN_ONLY_PRICES,
  ...PRICE_OPTIONS.map((o) => o.price),
];

// Price to preselect in admin forms.
export const DEFAULT_PRICE = PRICE_OPTIONS[0].price;
