import { NextRequest, NextResponse } from "next/server";
import { getCached, setCached } from "@/lib/cache";
import { findCurrencyByCode, findStockById } from "@/lib/catalog";
import { fetchStockMultiCurrencyHistory } from "@/lib/coingecko";
import { computeInflationShield, type DepositCadence } from "@/lib/shield-math";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const stock = findStockById(sp.get("stock") ?? "sp500-xstock");
  const currency = findCurrencyByCode(sp.get("currency") ?? "ngn");

  const daysParam = (sp.get("days") ?? "180").toLowerCase();
  let days: number | "max" = 180;
  if (daysParam === "max") {
    days = "max";
  } else {
    const parsedDays = Math.round(Number(daysParam));
    if (Number.isFinite(parsedDays) && parsedDays >= 7 && parsedDays <= 600) {
      days = parsedDays;
    }
  }

  const cadenceParam = sp.get("cadence");
  const cadence: DepositCadence =
    cadenceParam === "weekly" ? "weekly" : "monthly";

  const monthlyRaw = Number(sp.get("monthly") ?? currency.defaultMonthly);
  const monthly =
    Number.isFinite(monthlyRaw) && monthlyRaw > 0 ? monthlyRaw : currency.defaultMonthly;

  const cacheKey = `shield:${stock.id}:${currency.code}:${days}`;
  let marketData = getCached<Awaited<ReturnType<typeof fetchStockMultiCurrencyHistory>>>(cacheKey);

  try {
    if (!marketData) {
      marketData = await fetchStockMultiCurrencyHistory({
        coinId: stock.id,
        vsCurrency: currency.code,
        days,
      });
      setCached(cacheKey, marketData, 120_000);
    }

    const report = computeInflationShield({
      points: marketData.points,
      monthlyDepositLocal: monthly,
      cadence,
    });

    return NextResponse.json({
      stock,
      currency,
      days,
      cadence,
      fxRateLocalPerUsd: marketData.fxRateLocalPerUsd,
      currentPriceLocal: marketData.currentPriceLocal,
      currentPriceUsd: marketData.currentPriceUsd,
      solPriceUsd: marketData.solPriceUsd,
      report,
      fetchedAt: Date.now(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load CoinGecko stock data.";
    return NextResponse.json({ error: "SHIELD_FAILED", message }, { status: 502 });
  }
}
