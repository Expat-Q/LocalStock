import { describe, it, expect } from "vitest";
import { computeInflationShield } from "../shield-math";

describe("LocalStock Inflation Shield Math", () => {
  it("computes recurring monthly deposits and positive protection when stock rises in local currency", () => {
    const points = Array.from({ length: 61 }, (_, i) => ({
      timestamp: 1_700_000_000_000 + i * 86_400_000,
      priceLocal: 100_000 + i * 1_000, // rises from 100k to 160k NGN
      priceUsd: 100 + i * 0.5,
    }));

    const report = computeInflationShield({
      points,
      monthlyDepositLocal: 100_000,
    });

    expect(report.monthsTested).toBe(3); // days 0, 30, 60
    expect(report.totalCashDepositedLocal).toBe(300_000);
    expect(report.endingStockValueLocal).toBeGreaterThan(300_000);
    expect(report.verdict).toBe("STOCK_PROTECTED");
    expect(report.series).toHaveLength(61);
  });

  it("flags CASH_HELD_BETTER when stock declines in local currency", () => {
    const points = Array.from({ length: 31 }, (_, i) => ({
      timestamp: 1_700_000_000_000 + i * 86_400_000,
      priceLocal: 200_000 - i * 2_000,
      priceUsd: 200 - i * 2,
    }));

    const report = computeInflationShield({
      points,
      monthlyDepositLocal: 100_000,
    });

    expect(report.verdict).toBe("CASH_HELD_BETTER");
    expect(report.netGainLocal).toBeLessThan(0);
  });
});
