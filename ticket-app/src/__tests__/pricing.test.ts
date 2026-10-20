import {
  ADMIN_ONLY_PRICES,
  DEFAULT_PRICE,
  PRICE_OPTIONS,
  SALE_CUTOFF,
  VALID_PRICES,
} from "@/lib/pricing";

describe("pricing", () => {
  it("lists the three options", () => {
    expect(PRICE_OPTIONS).toEqual([
      { label: "cineclub", price: 5000 },
      { label: "rizoma", price: 8000 },
      { label: "cineclub + rizoma", price: 10000 },
    ]);
  });

  it("accepts free tickets plus every option price", () => {
    expect(VALID_PRICES).toEqual([0, 6500, 5000, 8000, 10000]);
    expect(DEFAULT_PRICE).toBe(5000);
  });

  it("keeps admin-only prices out of the public options", () => {
    expect(ADMIN_ONLY_PRICES).toEqual([6500]);
    for (const p of ADMIN_ONLY_PRICES) {
      expect(PRICE_OPTIONS.map((o) => o.price)).not.toContain(p);
      expect(VALID_PRICES).toContain(p);
    }
  });

  it("closes the online sale at 21:00 Buenos Aires on Oct 31", () => {
    expect(SALE_CUTOFF).toEqual(new Date("2026-11-01T00:00:00Z"));
  });
});
