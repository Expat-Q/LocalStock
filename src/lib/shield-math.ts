import type { PricePoint } from "./coingecko";

export interface ShieldSeriesPoint {
  timestamp: number;
  dateLabel: string;
  cashSavedLocal: number;
  stockValueLocal: number;
  stockValueUsd: number;
  sharesAccumulated: number;
}

export type DepositCadence = "weekly" | "monthly";

export interface InflationShieldReport {
  monthlyDepositLocal: number;
  cadence: DepositCadence;
  monthsTested: number; // total recurring deposits made
  totalCashDepositedLocal: number;
  endingStockValueLocal: number;
  endingStockValueUsd: number;
  totalSharesOwned: number;
  netGainLocal: number;
  netGainPct: number;
  startSharePriceLocal: number;
  endSharePriceLocal: number;
  startFxPerUsd: number;
  endFxPerUsd: number;
  fxChangePct: number; // Positive = local currency weakened vs USD
  verdict: "STOCK_PROTECTED" | "CASH_HELD_BETTER";
  series: ShieldSeriesPoint[];
}

/**
 * Replays recurring weekly (every 7 days) or monthly (every 30 days) savings
 * across real CoinGecko daily prices in the user's chosen local fiat currency.
 */
export function computeInflationShield(params: {
  points: PricePoint[];
  monthlyDepositLocal: number;
  cadence?: DepositCadence;
}): InflationShieldReport {
  const { points, monthlyDepositLocal, cadence = "monthly" } = params;
  const safeDeposit = Math.max(1, monthlyDepositLocal);
  const stepDays = cadence === "weekly" ? 7 : 30;

  if (points.length === 0) {
    return {
      monthlyDepositLocal: safeDeposit,
      cadence,
      monthsTested: 0,
      totalCashDepositedLocal: 0,
      endingStockValueLocal: 0,
      endingStockValueUsd: 0,
      totalSharesOwned: 0,
      netGainLocal: 0,
      netGainPct: 0,
      startSharePriceLocal: 0,
      endSharePriceLocal: 0,
      startFxPerUsd: 1,
      endFxPerUsd: 1,
      fxChangePct: 0,
      verdict: "STOCK_PROTECTED",
      series: [],
    };
  }

  let totalCash = 0;
  let totalShares = 0;
  let depositsCount = 0;
  const series: ShieldSeriesPoint[] = [];

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (i % stepDays === 0) {
      totalCash += safeDeposit;
      totalShares += safeDeposit / pt.priceLocal;
      depositsCount += 1;
    }

    const stockValLocal = totalShares * pt.priceLocal;
    const stockValUsd = totalShares * pt.priceUsd;

    series.push({
      timestamp: pt.timestamp,
      dateLabel: new Date(pt.timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      cashSavedLocal: Math.round(totalCash),
      stockValueLocal: Math.round(stockValLocal),
      stockValueUsd: Number(stockValUsd.toFixed(2)),
      sharesAccumulated: Number(totalShares.toFixed(6)),
    });
  }

  const first = points[0];
  const last = points[points.length - 1];
  const endingStockValueLocal = totalShares * last.priceLocal;
  const endingStockValueUsd = totalShares * last.priceUsd;
  const netGainLocal = endingStockValueLocal - totalCash;
  const netGainPct = totalCash > 0 ? (netGainLocal / totalCash) * 100 : 0;

  const startFx = first.priceLocal / first.priceUsd;
  const endFx = last.priceLocal / last.priceUsd;
  const fxChangePct = startFx > 0 ? ((endFx - startFx) / startFx) * 100 : 0;

  return {
    monthlyDepositLocal: safeDeposit,
    cadence,
    monthsTested: depositsCount,
    totalCashDepositedLocal: Math.round(totalCash),
    endingStockValueLocal: Math.round(endingStockValueLocal),
    endingStockValueUsd: Number(endingStockValueUsd.toFixed(2)),
    totalSharesOwned: Number(totalShares.toFixed(6)),
    netGainLocal: Math.round(netGainLocal),
    netGainPct: Number(netGainPct.toFixed(2)),
    startSharePriceLocal: first.priceLocal,
    endSharePriceLocal: last.priceLocal,
    startFxPerUsd: Number(startFx.toFixed(2)),
    endFxPerUsd: Number(endFx.toFixed(2)),
    fxChangePct: Number(fxChangePct.toFixed(2)),
    verdict: netGainLocal >= 0 ? "STOCK_PROTECTED" : "CASH_HELD_BETTER",
    series,
  };
}
