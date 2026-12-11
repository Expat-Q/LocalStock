"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Landmark } from "lucide-react";

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton),
  { ssr: false }
);

export function TopNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-borderRule bg-sheet/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2 text-forest shrink-0">
            <Landmark className="h-5 w-5 text-ochre" strokeWidth={1.75} />
            <span className="font-mono text-[15px] sm:text-[16px] font-bold tracking-tight uppercase">
              LocalStock
            </span>
          </Link>
          <span className="hidden border-l border-borderRule pl-3 font-mono text-[11px] uppercase tracking-wider text-inkSecondary md:inline truncate">
            Global U.S. Stocks in Your Currency
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <Link
            href="/shield"
            className="text-[13px] font-medium text-inkSecondary hover:text-forest"
          >
            Statement
          </Link>
          <Link
            href="/shield?currency=ngn&stock=sp500-xstock&monthly=150000&days=180"
            className="hidden text-[13px] font-medium text-ochre hover:underline lg:inline"
          >
            Lagos Example (₦150k/mo)
          </Link>
          <WalletMultiButton />
        </div>
      </div>
    </header>
  );
}
