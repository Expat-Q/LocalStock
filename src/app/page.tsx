import React from "react";
import Link from "next/link";
import { ArrowRight, Check, AlertTriangle } from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";
import { FooterAttribution } from "@/components/layout/FooterAttribution";
import { SUPPORTED_CURRENCIES, TOKENIZED_STOCKS } from "@/lib/catalog";

const SAMPLE_URL = "/shield?currency=ngn&stock=sp500-xstock&monthly=150000&days=180";

export default function LocalStockLandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopNav />

      <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-10 lg:px-6 lg:py-14 space-y-12">
        {/* 1. Editorial Hero + Sample Purchasing Power Statement */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="space-y-5">
            <div className="inline-block border-b-2 border-ochre pb-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-ochre">
              Global U.S. Stocks in Your Currency · CoinGecko × Solana
            </div>

            <h1 className="text-[32px] font-bold leading-[38px] tracking-tight text-forest sm:text-[42px] sm:leading-[48px]">
              Earning in Naira, Rupees, or Pesos? See what U.S. stocks would have protected.
            </h1>

            <p className="max-w-[560px] text-[15px] leading-[24px] text-inkSecondary">
              Most people outside the U.S. cannot open a Wall Street brokerage account—or lose
              savings to currency drops and high fintech fees. Pick your local currency to see real
              CoinGecko stock history, then buy your first $5 fractional share on Solana in one
              click.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link
                href="/shield"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-control bg-forest px-6 font-mono text-[13px] font-semibold uppercase tracking-wider text-ivory hover:bg-forestSub"
              >
                Build My Statement
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={SAMPLE_URL}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-control border-2 border-forest bg-sheet px-6 font-mono text-[13px] font-semibold uppercase tracking-wider text-forest hover:bg-sheetAlt"
              >
                See Lagos Example (₦150k/mo)
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 font-mono text-[12px] text-inkSecondary">
              <span>• No wallet needed to check</span>
              <span>• {SUPPORTED_CURRENCIES.length} global currencies</span>
              <span>• Start with $5 on Solana</span>
            </div>
          </div>

          {/* Tactile Sample Statement Preview */}
          <div className="statement-sheet p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b-2 border-forest pb-4">
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ochre">
                  Sample Purchasing Power Statement
                </div>
                <div className="mt-0.5 text-[20px] font-bold text-forest">
                  S&amp;P 500 (SPYx) in Nigerian Naira
                </div>
                <div className="font-mono text-[11px] text-inkSecondary">
                  Saving ₦150,000 / month · Real CoinGecko daily rates
                </div>
              </div>
              <div className="border-2 border-gainText bg-gainBg px-3 py-1.5 text-right text-gainText">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  Access
                </div>
                <div className="font-mono text-[13px] font-bold">24/7 ON SOLANA</div>
              </div>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-inkSecondary">
                8 Live Fractional U.S. Stocks Available
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[12px]">
                {TOKENIZED_STOCKS.slice(0, 6).map((s) => (
                  <Link
                    key={s.id}
                    href={`/shield?currency=ngn&stock=${s.id}&monthly=150000&days=180`}
                    className="flex items-center justify-between border border-borderRule bg-ivory px-3 py-2 text-forest hover:border-forest"
                  >
                    <span className="font-semibold">{s.company.split(" ")[0]}</span>
                    <span className="text-inkSecondary">{s.symbol}</span>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href={SAMPLE_URL}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-control border border-forest bg-ivory font-mono text-[11px] font-semibold uppercase tracking-wider text-forest hover:bg-forest hover:text-ivory"
            >
              Open Live Interactive Statement
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* 2. Three-Step Plain-English Walkthrough */}
        <section className="border-t-2 border-forest pt-8 space-y-5">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-inkSecondary">
            How LocalStock Works
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border border-borderRule bg-sheet p-5 space-y-2">
              <div className="font-mono text-[12px] font-bold text-ochre">01</div>
              <h2 className="text-[16px] font-semibold text-forest">Pick Your Local Currency</h2>
              <p className="text-[13px] leading-[20px] text-inkSecondary">
                Choose Naira, Rupees, Pesos, Reais, Lira, or Dollars and enter how much you set
                aside each month.
              </p>
            </div>

            <div className="border border-borderRule bg-sheet p-5 space-y-2">
              <div className="font-mono text-[12px] font-bold text-ochre">02</div>
              <h2 className="text-[16px] font-semibold text-forest">
                Compare Cash vs. U.S. Stocks
              </h2>
              <p className="text-[13px] leading-[20px] text-inkSecondary">
                LocalStock pulls real historical prices directly from CoinGecko in your currency—so
                you see exact purchasing power and print/save your statement.
              </p>
            </div>

            <div className="border border-borderRule bg-sheet p-5 space-y-2">
              <div className="font-mono text-[12px] font-bold text-ochre">03</div>
              <h2 className="text-[16px] font-semibold text-forest">
                Buy Your First $5 Share on Solana
              </h2>
              <p className="text-[13px] leading-[20px] text-inkSecondary">
                Connect Phantom or Solflare and swap USDC or SOL into fractional S&amp;P 500,
                Nvidia, Apple, or Tesla shares via Jupiter in seconds.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Honesty & Transparency Strip */}
        <section className="grid grid-cols-1 gap-6 border border-forest bg-sheet p-6 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-wider text-gainText">
              <Check className="h-4 w-4" strokeWidth={2} />
              Why Solana Tokenized Stocks
            </div>
            <ul className="space-y-2 text-[13px] leading-[20px] text-inkPrimary">
              <li>• Buy fractional shares starting at $5 — no $500 whole-share barrier.</li>
              <li>• Trade 24/7 globally via Jupiter with sub-cent Solana network fees.</li>
              <li>• Every historical price point is verifiable via CoinGecko API.</li>
            </ul>
          </div>

          <div className="space-y-3 border-t border-borderRule pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <div className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-wider text-warnText">
              <AlertTriangle className="h-4 w-4" strokeWidth={2} />
              Important Risks to Know
            </div>
            <ul className="space-y-2 text-[13px] leading-[20px] text-inkSecondary">
              <li>• Stocks can go down as well as up — past gains never guarantee future returns.</li>
              <li>• Tokenized stocks (xStocks) are onchain tracker tokens, not SIPC-insured brokerage accounts.</li>
              <li>• LocalStock is non-custodial: your keys and tokens stay in your own Solana wallet.</li>
            </ul>
          </div>
        </section>

        {/* 4. Bottom CTA */}
        <section className="statement-sheet flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[20px] font-bold text-forest">
              See what your monthly savings look like in global stocks.
            </h2>
            <p className="text-[13px] text-inkSecondary">
              Real CoinGecko multi-currency history + 1-click fractional Solana shares.
            </p>
          </div>
          <Link
            href="/shield"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-control bg-ochre px-6 font-mono text-[12px] font-semibold uppercase tracking-wider text-white hover:bg-ochreHover"
          >
            Build My Statement
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>

      <FooterAttribution />
    </div>
  );
}
