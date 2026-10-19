import {
  ADMIN_ONLY_PRICES,
  DEFAULT_PRICE,
  getCurrentPrice,
  getPriceInfo,
  PRICE_TIERS,
  SALE_CUTOFF,
  VALID_PRICES,
} from "@/lib/pricing";

describe("pricing", () => {
  it("lists the two tiers in ascending order", () => {
    expect(PRICE_TIERS.map((t) => t.price)).toEqual([5000, 8000]);
  });

  it("accepts free tickets plus every tier price", () => {
    expect(VALID_PRICES).toEqual([0, 6500, 5000, 8000]);
    expect(DEFAULT_PRICE).toBe(5000);
  });

  it("keeps admin-only prices out of the public tiers", () => {
    expect(ADMIN_ONLY_PRICES).toEqual([6500]);
    for (const p of ADMIN_ONLY_PRICES) {
      expect(PRICE_TIERS.map((t) => t.price)).not.toContain(p);
      expect(VALID_PRICES).toContain(p);
    }
  });

  it("starts at $5.000 until Oct 25 00:00 Buenos Aires", () => {
    const info = getPriceInfo(new Date("2026-10-19T12:00:00Z"));
    expect(info).toEqual({
      currentTierIndex: 0,
      currentPrice: 5000,
      currentLabel: "cineclub + rizoma",
      nextPrice: 8000,
      changeAt: new Date("2026-10-25T03:00:00Z"),
    });
    expect(getCurrentPrice(new Date("2026-10-25T02:59:59Z"))).toBe(5000);
  });

  it("ends the $8.000 tier at the sale cutoff with no next price", () => {
    const info = getPriceInfo(new Date("2026-10-25T03:00:00Z"));
    expect(info).toEqual({
      currentTierIndex: 1,
      currentPrice: 8000,
      currentLabel: "cineclub + rizoma",
      nextPrice: null,
      changeAt: SALE_CUTOFF,
    });
    expect(SALE_CUTOFF).toEqual(new Date("2026-11-01T00:00:00Z"));
  });
});
