import {
  ADMIN_ONLY_PRICES,
  DEFAULT_PRICE,
  PRICE_OPTIONS,
  SALE_CUTOFF,
  VALID_PRICES,
} from "@/lib/pricing";

describe("pricing", () => {
  it("lists the single option", () => {
    expect(PRICE_OPTIONS).toEqual([{ label: "entrada", price: 10000 }]);
  });

  it("accepts free tickets plus every option price", () => {
    expect(VALID_PRICES).toEqual([0, 6500, 10000]);
    expect(DEFAULT_PRICE).toBe(10000);
  });

  it("keeps admin-only prices out of the public options", () => {
    expect(ADMIN_ONLY_PRICES).toEqual([6500]);
    for (const p of ADMIN_ONLY_PRICES) {
      expect(PRICE_OPTIONS.map((o) => o.price)).not.toContain(p);
      expect(VALID_PRICES).toContain(p);
    }
  });

  it("closes the online sale at 02:00 Buenos Aires on Dec 25", () => {
    expect(SALE_CUTOFF).toEqual(new Date("2026-12-25T05:00:00Z"));
  });
});
