"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Printer, ChevronDown, ChevronUp } from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";
import { FooterAttribution } from "@/components/layout/FooterAttribution";
import { ShieldChart } from "@/components/shield/ShieldChart";
import { FractionalBuyPanel } from "@/components/shield/FractionalBuyPanel";
import { ShareCardActions } from "@/components/shield/ShareCardActions";
import { CustomSelect } from "@/components/ui/CustomSelect";
import {
  SUPPORTED_CURRENCIES,
  TOKENIZED_STOCKS,
  findCurrencyByCode,
  findStockById,
  type FiatCurrencyMeta,
  type TokenizedStockMeta,
} from "@/lib/catalog";
import type { DepositCadence, InflationShieldReport } from "@/lib/shield-math";

interface ShieldApiPayload {
  stock: TokenizedStockMeta;
  currency: FiatCurrencyMeta;
  days: number | "max";
  cadence: DepositCadence;
  fxRateLocalPerUsd: number;
  currentPriceLocal: number;
  currentPriceUsd: number;
  solPriceUsd: number;
  report: InflationShieldReport;
  fetchedAt: number;
}

function ShieldWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [currencyCode, setCurrencyCode] = useState<string>(
    searchParams.get("currency") ?? "ngn"
  );
  const [stockId, setStockId] = useState<string>(searchParams.get("stock") ?? "sp500-xstock");
  const [days, setDays] = useState<number | "max">(() => {
    const raw = (searchParams.get("days") ?? "180").toLowerCase();
    if (raw === "max") return "max";
    const n = Number(raw);
    return Number.isFinite(n) && n >= 7 && n <= 600 ? n : 180;
  });
  const [cadence, setCadence] = useState<DepositCadence>(
    searchParams.get("cadence") === "weekly" ? "weekly" : "monthly"
  );
  const [customWeeks, setCustomWeeks] = useState<string>("6");
  const [monthly, setMonthly] = useState<number>(() => {
    const c = findCurrencyByCode(searchParams.get("currency") ?? "ngn");
    const m = Number(searchParams.get("monthly"));
    return Number.isFinite(m) && m > 0 ? m : c.defaultMonthly;
  });

  const [data, setData] = useState<ShieldApiPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showProof, setShowProof] = useState<boolean>(false);

  const selectedCurrency = findCurrencyByCode(currencyCode);
  const selectedStock = findStockById(stockId);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams({
          currency: currencyCode,
          stock: stockId,
          days: String(days),
          monthly: String(monthly),
          cadence,
        });
        router.replace(`/shield?${qs.toString()}`, { scroll: false });

        const res = await fetch(`/api/shield?${qs.toString()}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || "Failed to load statement.");
        if (active) setData(json as ShieldApiPayload);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Failed to load data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    const timer = setTimeout(load, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [currencyCode, stockId, days, monthly, cadence, router]);

  function handleCurrencyChange(newCode: string) {
    const meta = findCurrencyByCode(newCode);
    setCurrencyCode(meta.code);
    setMonthly(meta.defaultMonthly);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <TopNav />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-8">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-ochre hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            {data && !loading && (
              <ShareCardActions
                stock={data.stock}
                currency={data.currency}
                report={data.report}
                fxRateLocalPerUsd={data.fxRateLocalPerUsd}
              />
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-control border border-borderRule bg-sheet px-3.5 font-mono text-[11px] font-semibold uppercase text-forest hover:border-forest hover:bg-forest hover:text-ivory transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Clean Two-Row Selector Card */}
        <section className="no-print rounded-[6px] border border-borderRule bg-sheet p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wide text-inkSecondary">
                1. Your Currency
              </label>
              <CustomSelect
                ariaLabel="Select your currency"
                value={currencyCode}
                onChange={handleCurrencyChange}
                options={SUPPORTED_CURRENCIES.map((c) => ({
                  value: c.code,
                  label: `${c.country} — ${c.name}`,
                  sublabel: c.localStablecoin
                    ? `Supports direct ${c.localStablecoin.symbol} swaps on Solana`
                    : `${c.code.toUpperCase()} live CoinGecko FX rate`,
                  symbolBadge: c.symbol.trim(),
                  badge: c.localStablecoin ? c.localStablecoin.symbol : c.code.toUpperCase(),
                }))}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-mono text-[11px] font-semibold uppercase tracking-wide text-inkSecondary">
                  2. Savings ({selectedCurrency.code.toUpperCase()})
                </label>
                <div className="inline-flex rounded-control border border-borderRule bg-sheetAlt p-0.5 font-mono text-[10px]">
                  {(["weekly", "monthly"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCadence(c)}
                      className={`rounded-[2px] px-2 py-0.5 uppercase font-semibold ${
                        cadence === c ? "bg-forest text-ivory" : "text-inkSecondary hover:text-forest"
                      }`}
                    >
                      {c === "weekly" ? "Weekly" : "Monthly"}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                min={1}
                value={monthly}
                onChange={(e) => setMonthly(Math.max(1, Number(e.target.value) || 0))}
                className="h-11 w-full rounded-control border border-borderRule bg-ivory px-3.5 font-mono text-[15px] tabular-nums text-forest focus:border-forest focus:bg-sheet focus:outline-none"
              />
            </div>

            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wide text-inkSecondary">
                3. U.S. Stock on Solana
              </label>
              <CustomSelect
                ariaLabel="Select U.S. stock on Solana"
                value={stockId}
                onChange={setStockId}
                options={TOKENIZED_STOCKS.map((s) => ({
                  value: s.id,
                  label: s.company,
                  sublabel: s.tagline,
                  badge: s.symbol,
                  logoUrl: s.logoUrl,
                }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-borderRule/70 pt-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-inkSecondary shrink-0">
                4. Time Period
              </span>
              <div className="grid h-10 w-full grid-cols-5 rounded-control border border-borderRule bg-sheetAlt p-0.5 sm:w-[280px]">
                {(
                  [
                    [30, "1M"],
                    [90, "3M"],
                    [180, "6M"],
                    [365, "1Y"],
                    ["max", "All"],
                  ] as const
                ).map(([d, lbl]) => (
                  <button
                    key={String(d)}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`rounded-[2px] font-mono text-[11px] font-semibold uppercase transition-colors ${
                      days === d ? "bg-forest text-ivory" : "text-inkSecondary hover:text-forest"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase text-inkSecondary">
                Custom Weeks:
              </span>
              <input
                type="number"
                min={1}
                max={75}
                value={customWeeks}
                onChange={(e) => setCustomWeeks(e.target.value)}
                className="h-9 w-20 rounded-control border border-borderRule bg-ivory px-2.5 font-mono text-[13px] text-forest focus:border-forest focus:bg-sheet focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const wks = Math.max(1, Math.min(75, Math.round(Number(customWeeks) || 4)));
                  setCustomWeeks(String(wks));
                  setCadence("weekly");
                  setDays(wks * 7);
                }}
                className="h-9 rounded-control border border-forest bg-sheet px-3 font-mono text-[11px] font-semibold uppercase text-forest hover:bg-forest hover:text-ivory transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </section>

        {loading && (
          <div className="rounded-[6px] border border-borderRule bg-sheet p-8 space-y-4">
            <div className="font-mono text-[12px] text-inkSecondary">
              Fetching real {selectedStock.company} prices in {selectedCurrency.name} from
              CoinGecko API...
            </div>
            <div className="h-64 animate-pulse rounded bg-sheetAlt" />
          </div>
        )}

        {error && !loading && (
          <div className="rounded-[6px] border border-lossText/40 bg-lossBg p-5 text-[13px] text-lossText">
            {error}
          </div>
        )}

        {data && !loading && (
          <div className="space-y-8">
            {/* Open Statement Header + Verdict Stamp */}
            <section className="flex flex-col gap-5 border-b border-borderRule pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ochre">
                  Purchasing Power Statement · {data.currency.country} ({data.currency.code.toUpperCase()})
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={data.stock.logoUrl}
                    alt={data.stock.company}
                    className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full border border-borderRule bg-sheet object-cover"
                  />
                  <h1 className="text-[24px] font-bold tracking-tight text-forest sm:text-[32px] leading-tight">
                    {data.stock.company} ({data.stock.symbol}) vs. Local Cash
                  </h1>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1.5 font-mono text-[12px] text-inkSecondary">
                  <span>
                    1 Share Today:{" "}
                    <strong className="text-forest">
                      {data.currency.symbol}
                      {Math.round(data.currentPriceLocal).toLocaleString()} ($
                      {data.currentPriceUsd.toFixed(2)})
                    </strong>
                  </span>
                  <span>
                    Live Rate:{" "}
                    <strong className="text-forest">
                      $1 = {data.currency.symbol}
                      {data.fxRateLocalPerUsd.toLocaleString(undefined, {
                        maximumFractionDigits: 2,
                      })}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Bold Editorial Verdict Stamp */}
              <div
                className={`flex w-full flex-col items-start rounded-[6px] border-2 px-5 py-3.5 lg:w-auto lg:items-end ${
                  data.report.verdict === "STOCK_PROTECTED"
                    ? "border-gainText bg-gainBg text-gainText"
                    : "border-lossText bg-lossBg text-lossText"
                }`}
              >
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
                  {data.report.monthsTested}-
                  {data.report.cadence === "weekly" ? "Week" : "Month"} Result
                </span>
                <span className="font-mono text-[17px] sm:text-[19px] font-bold tracking-tight">
                  {data.report.verdict === "STOCK_PROTECTED"
                    ? "STOCK PROTECTED SAVINGS"
                    : "CASH HELD BETTER"}{" "}
                  ({data.report.netGainLocal >= 0 ? "+" : "-"}
                  {data.currency.symbol}
                  {Math.abs(data.report.netGainLocal).toLocaleString()})
                </span>
                <span className="font-mono text-[11px]">
                  {data.report.netGainPct >= 0 ? "+" : ""}
                  {data.report.netGainPct.toFixed(2)}% in {data.currency.code.toUpperCase()}
                </span>
              </div>
            </section>

            {/* Spacious Two-Column Split: Statement & Chart (Left) + $5 Fractional Buy (Right) */}
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-8">
                {/* 3-Box Outcome Summary */}
                <div className="overflow-hidden rounded-[6px] border border-borderRule bg-sheet">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderRule bg-sheetAlt/70 px-5 py-3">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-forest">
                      Saving {data.currency.symbol}
                      {data.report.monthlyDepositLocal.toLocaleString()}/
                      {data.report.cadence === "weekly" ? "week" : "month"} for{" "}
                      {data.report.monthsTested} Deposits
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowProof((v) => !v)}
                      className="no-print inline-flex items-center gap-1 font-mono text-[11px] font-medium text-ochre hover:underline"
                    >
                      How we calculated this
                      {showProof ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-borderRule sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    <div className="p-5 sm:p-6 space-y-1.5">
                      <div className="font-mono text-[11px] uppercase text-inkSecondary">
                        Saved in {data.stock.company}
                      </div>
                      <div className="font-mono text-[24px] font-bold tabular-nums text-gainText">
                        {data.currency.symbol}
                        {data.report.endingStockValueLocal.toLocaleString()}
                      </div>
                      <div className="font-mono text-[11px] text-inkSecondary">
                        Worth ${data.report.endingStockValueUsd.toLocaleString()} (
                        {data.report.totalSharesOwned.toFixed(4)} {data.stock.symbol})
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-1.5">
                      <div className="font-mono text-[11px] uppercase text-inkSecondary">
                        Kept in Local Cash
                      </div>
                      <div className="font-mono text-[24px] font-bold tabular-nums text-cashBlue">
                        {data.currency.symbol}
                        {data.report.totalCashDepositedLocal.toLocaleString()}
                      </div>
                      <div className="font-mono text-[11px] text-inkSecondary">
                        {data.report.monthsTested} × {data.currency.symbol}
                        {data.report.monthlyDepositLocal.toLocaleString()} deposited
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-1.5">
                      <div className="font-mono text-[11px] uppercase text-inkSecondary">
                        Net Difference
                      </div>
                      <div
                        className={`font-mono text-[24px] font-bold tabular-nums ${
                          data.report.netGainLocal >= 0 ? "text-gainText" : "text-lossText"
                        }`}
                      >
                        {data.report.netGainLocal >= 0 ? "+" : "-"}
                        {data.currency.symbol}
                        {Math.abs(data.report.netGainLocal).toLocaleString()}
                      </div>
                      <div className="font-mono text-[11px] text-inkSecondary">
                        FX move: {data.report.fxChangePct >= 0 ? "+" : ""}
                        {data.report.fxChangePct.toFixed(1)}% ({data.currency.code.toUpperCase()}/USD)
                      </div>
                    </div>
                  </div>

                  {showProof && (
                    <div className="border-t border-borderRule bg-ivory/80 p-5 text-[12px] leading-[19px] text-inkSecondary space-y-2">
                      <div className="font-mono text-[11px] font-semibold uppercase text-forest">
                        Data Proof (CoinGecko Multi-Currency API)
                      </div>
                      <p className="break-all">
                        • <strong>Price Source:</strong>{" "}
                        <span className="font-mono text-forest">
                          /coins/{data.stock.id}/market_chart?vs_currency={data.currency.code}
                          &amp;days={data.days}
                        </span>{" "}
                        ({data.report.series.length} daily price points).
                      </p>
                      <p>
                        • <strong>Share Price Move:</strong> {data.currency.symbol}
                        {Math.round(data.report.startSharePriceLocal).toLocaleString()} →{" "}
                        {data.currency.symbol}
                        {Math.round(data.report.endSharePriceLocal).toLocaleString()} per{" "}
                        {data.stock.symbol}.
                      </p>
                      <p className="break-all">
                        • <strong>Solana Mint:</strong>{" "}
                        <span className="font-mono text-forest">{data.stock.mint}</span> (xStocks
                        SPL Token, 8 decimals).
                      </p>
                    </div>
                  )}
                </div>

                <ShieldChart
                  series={data.report.series}
                  currencySymbol={data.currency.symbol}
                  stockCompany={data.stock.company}
                />
              </div>

              {/* Right Column: Fractional Buy & Sell Panel */}
              <div className="lg:col-span-4 lg:sticky lg:top-24">
                <FractionalBuyPanel
                  stock={data.stock}
                  currency={data.currency}
                  fxRateLocalPerUsd={data.fxRateLocalPerUsd}
                  currentPriceUsd={data.currentPriceUsd}
                  solPriceUsd={data.solPriceUsd}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <FooterAttribution />
    </div>
  );
}

export default function ShieldPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ivory" />}>
      <ShieldWorkspace />
    </Suspense>
  );
}
