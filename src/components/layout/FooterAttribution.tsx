import React from "react";

export function FooterAttribution() {
  return (
    <footer className="mt-12 border-t border-borderRule bg-sheet">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 py-4 text-[12px] text-inkSecondary sm:flex-row lg:px-6">
        <div>
          LocalStock — Historical purchasing-power replay (past stock performance never guarantees
          future returns). Non-custodial.
        </div>
        <div>
          Data provided by{" "}
          <a
            href="https://www.coingecko.com/en/api?utm_source=localstock&utm_medium=referral"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ochre hover:underline"
          >
            CoinGecko API
          </a>
          {" · "}Solana xStocks · Swaps via Jupiter
        </div>
      </div>
    </footer>
  );
}
