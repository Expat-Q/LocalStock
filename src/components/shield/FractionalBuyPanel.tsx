"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PublicKey, VersionedTransaction } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { ExternalLink, RefreshCw } from "lucide-react";
import type { FiatCurrencyMeta, TokenizedStockMeta } from "@/lib/catalog";
import type { JupiterQuote } from "@/lib/jupiter";

const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const SOL_MINT = "So11111111111111111111111111111111111111112";

interface SettlementAsset {
  key: string;
  symbol: string;
  mint: string;
  decimals: number;
  isLocalStablecoin?: boolean;
}

interface FractionalBuyPanelProps {
  stock: TokenizedStockMeta;
  currency: FiatCurrencyMeta;
  fxRateLocalPerUsd: number;
  currentPriceUsd: number;
  solPriceUsd: number;
}

function formatCompactPreset(val: number, symbol: string): string {
  if (val >= 1_000_000) return `${symbol}${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1)}M`;
  if (val >= 1_000) return `${symbol}${(val / 1_000).toFixed(val % 1_000 === 0 ? 0 : 1)}k`;
  return `${symbol}${val}`;
}

export function FractionalBuyPanel({
  stock,
  currency,
  fxRateLocalPerUsd,
  currentPriceUsd,
  solPriceUsd,
}: FractionalBuyPanelProps) {
  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction } = useWallet();

  // Build live settlement asset options (USDC, SOL, plus verified on-chain local stablecoin like EURC/MXNe)
  const settlementOptions: SettlementAsset[] = useMemo(() => {
    const base: SettlementAsset[] = [
      { key: "USDC", symbol: "USDC", mint: USDC_MINT, decimals: 6 },
      { key: "SOL", symbol: "SOL", mint: SOL_MINT, decimals: 9 },
    ];
    if (currency.localStablecoin) {
      base.unshift({
        key: currency.localStablecoin.symbol,
        symbol: currency.localStablecoin.symbol,
        mint: currency.localStablecoin.mint,
        decimals: currency.localStablecoin.decimals,
        isLocalStablecoin: true,
      });
    }
    return base;
  }, [currency.localStablecoin]);

  const [tradeSide, setTradeSide] = useState<"buy" | "sell">("buy");
  const [assetKey, setAssetKey] = useState<string>(
    currency.localStablecoin ? currency.localStablecoin.symbol : "USDC"
  );
  const [inputMode, setInputMode] = useState<"local" | "usd">(
    currency.code === "usd" ? "usd" : "local"
  );
  const [amountText, setAmountText] = useState<string>(
    currency.code === "usd" ? "5" : String(currency.quickBuyLocal[0])
  );

  // Sync defaults cleanly when user switches currency
  useEffect(() => {
    if (currency.localStablecoin) {
      setAssetKey(currency.localStablecoin.symbol);
    } else {
      setAssetKey((prev) => (prev === "SOL" ? "SOL" : "USDC"));
    }
    if (currency.code === "usd") {
      setInputMode("usd");
      setAmountText("5");
    } else {
      setInputMode("local");
      setAmountText(String(currency.quickBuyLocal[0]));
    }
  }, [currency.code, currency.localStablecoin, currency.quickBuyLocal]);

  const selectedAsset =
    settlementOptions.find((a) => a.key === assetKey) ?? settlementOptions[0];

  const [walletStockBal, setWalletStockBal] = useState<number>(0);
  const [walletAssetBal, setWalletAssetBal] = useState<number>(0);
  const [loadingBal, setLoadingBal] = useState<boolean>(false);

  const [quote, setQuote] = useState<JupiterQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState<boolean>(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteAgeSec, setQuoteAgeSec] = useState<number>(0);

  const [reviewOpen, setReviewOpen] = useState<boolean>(false);
  const [txStage, setTxStage] = useState<
    "idle" | "building" | "signing" | "confirming" | "confirmed" | "failed"
  >("idle");
  const [txSig, setTxSig] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);

  const numericInput = Math.max(0, Number(amountText) || 0);
  const usdValue =
    inputMode === "local" && fxRateLocalPerUsd > 0
      ? numericInput / fxRateLocalPerUsd
      : numericInput;
  const localValue =
    inputMode === "local" ? numericInput : numericInput * fxRateLocalPerUsd;

  // Compute exact input token amount in UI units and raw base units
  const inputUiAmount = useMemo(() => {
    if (usdValue <= 0) return 0;
    if (tradeSide === "sell") {
      return currentPriceUsd > 0 ? usdValue / currentPriceUsd : 0;
    }
    if (selectedAsset.isLocalStablecoin) {
      return localValue;
    }
    if (selectedAsset.key === "SOL") {
      return solPriceUsd > 0 ? usdValue / solPriceUsd : 0;
    }
    return usdValue; // USDC
  }, [tradeSide, usdValue, localValue, currentPriceUsd, solPriceUsd, selectedAsset]);

  const inputMint = tradeSide === "buy" ? selectedAsset.mint : stock.mint;
  const outputMint = tradeSide === "buy" ? stock.mint : selectedAsset.mint;
  const inputDecimals = tradeSide === "buy" ? selectedAsset.decimals : stock.decimals;
  const outputDecimals = tradeSide === "buy" ? stock.decimals : selectedAsset.decimals;

  const rawInputAmount = useMemo(() => {
    if (inputUiAmount <= 0) return "0";
    const raw = Math.floor(inputUiAmount * 10 ** inputDecimals);
    return raw > 0 ? String(raw) : "0";
  }, [inputUiAmount, inputDecimals]);

  // Fetch live wallet balances when connected
  const fetchBalances = useCallback(async () => {
    if (!publicKey) return;
    setLoadingBal(true);
    try {
      async function getBal(mint: string): Promise<number> {
        if (!publicKey) return 0;
        if (mint === SOL_MINT) {
          const lamports = await connection.getBalance(publicKey, "confirmed");
          return lamports / 1e9;
        }
        const accounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
          mint: new PublicKey(mint),
        });
        return accounts.value.reduce(
          (sum, acc) => sum + Number(acc.account.data.parsed?.info?.tokenAmount?.uiAmount ?? 0),
          0
        );
      }

      const [stockBal, assetBal] = await Promise.all([
        getBal(stock.mint),
        getBal(selectedAsset.mint),
      ]);
      setWalletStockBal(stockBal);
      setWalletAssetBal(assetBal);
    } catch {
      // Non-fatal RPC read error
    } finally {
      setLoadingBal(false);
    }
  }, [connection, publicKey, stock.mint, selectedAsset.mint]);

  useEffect(() => {
    if (connected && publicKey) {
      fetchBalances();
    } else {
      setWalletStockBal(0);
      setWalletAssetBal(0);
    }
  }, [connected, publicKey, fetchBalances]);

  // Fetch live Jupiter quote
  useEffect(() => {
    if (usdValue < 1 || rawInputAmount === "0") {
      setQuote(null);
      setQuoteError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setQuoteLoading(true);
      setQuoteError(null);
      try {
        const qs = new URLSearchParams({
          inputMint,
          outputMint,
          amount: rawInputAmount,
          slippageBps: "100",
        });
        const res = await fetch(`/api/quote?${qs.toString()}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Quote unavailable.");
        setQuote(data as JupiterQuote);
        setQuoteAgeSec(0);
      } catch (err) {
        setQuote(null);
        setQuoteError(err instanceof Error ? err.message : "Could not fetch swap quote.");
      } finally {
        setQuoteLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [usdValue, rawInputAmount, inputMint, outputMint]);

  useEffect(() => {
    if (!quote) return;
    const interval = setInterval(() => {
      setQuoteAgeSec(Math.floor((Date.now() - quote.quoteFetchedAt) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [quote]);

  async function handleConfirmSwap() {
    if (!publicKey || !quote || rawInputAmount === "0") return;
    setTxError(null);
    setTxSig(null);
    setTxStage("building");

    try {
      const res = await fetch("/api/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: publicKey.toBase58(),
          inputMint,
          outputMint,
          amount: rawInputAmount,
          slippageBps: 100,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Swap build failed.");

      setTxStage("signing");
      const bytes = Uint8Array.from(atob(data.transaction), (c) => c.charCodeAt(0));
      const tx = VersionedTransaction.deserialize(bytes);
      const sig = await sendTransaction(tx, connection, { skipPreflight: false });

      setTxStage("confirming");
      const latest = await connection.getLatestBlockhash("confirmed");
      const conf = await connection.confirmTransaction(
        {
          signature: sig,
          blockhash: latest.blockhash,
          lastValidBlockHeight: latest.lastValidBlockHeight,
        },
        "confirmed"
      );

      if (conf.value.err) {
        throw new Error("Transaction failed on Solana. No funds were moved.");
      }

      setTxSig(sig);
      setTxStage("confirmed");
      await fetchBalances();
    } catch (err) {
      setTxStage("failed");
      setTxError(err instanceof Error ? err.message : "Transaction cancelled or failed.");
    }
  }

  const outputUiAmount = quote ? Number(quote.outAmount) / 10 ** outputDecimals : null;
  const minOutputUiAmount = quote ? Number(quote.minOutAmount) / 10 ** outputDecimals : null;

  const usdPresets = [5, 25, 50, 100];
  const activePresets = inputMode === "local" ? currency.quickBuyLocal : usdPresets;

  return (
    <section className="no-print rounded-[6px] border border-borderRule bg-sheet p-5 sm:p-6 space-y-5">
      {/* Header + Buy / Sell Switch */}
      <div className="space-y-3 border-b border-borderRule pb-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-forest">
            Trade Fractional {stock.symbol}
          </h2>
          {currency.localStablecoin && (
            <span className="rounded-[3px] border border-gainText/30 bg-gainBg px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-gainText">
              {currency.localStablecoin.symbol} Direct
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-control border border-borderRule bg-sheetAlt p-1 font-mono text-[12px]">
          <button
            type="button"
            onClick={() => setTradeSide("buy")}
            className={`h-9 rounded-[3px] font-semibold uppercase transition-colors ${
              tradeSide === "buy"
                ? "bg-forest text-ivory"
                : "bg-transparent text-forest/75 hover:bg-sheet hover:text-forest"
            }`}
          >
            Buy {stock.symbol}
          </button>
          <button
            type="button"
            onClick={() => setTradeSide("sell")}
            className={`h-9 rounded-[3px] font-semibold uppercase transition-colors ${
              tradeSide === "sell"
                ? "bg-forest text-ivory"
                : "bg-transparent text-forest/75 hover:bg-sheet hover:text-forest"
            }`}
          >
            Sell {stock.symbol}
          </button>
        </div>
      </div>

      {/* Quick Presets (Local Currency or USD) */}
      <div className="grid grid-cols-4 gap-2 font-mono text-[11px] sm:text-[12px]">
        {activePresets.map((amt) => (
          <button
            key={amt}
            type="button"
            onClick={() => setAmountText(String(amt))}
            className={`h-10 rounded-control border font-semibold transition-colors ${
              Number(amountText) === amt
                ? "border-forest bg-forest text-ivory"
                : "border-borderRule bg-ivory text-forest hover:border-forest"
            }`}
          >
            {inputMode === "local"
              ? formatCompactPreset(amt, currency.symbol)
              : `$${amt}`}
          </button>
        ))}
      </div>

      {/* Amount Input + Local/USD Toggle */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <label className="font-medium text-inkSecondary">
            {tradeSide === "buy" ? "Amount to Invest" : "Amount to Sell"}
          </label>
          {currency.code !== "usd" && (
            <div className="inline-flex rounded-control border border-borderRule bg-sheetAlt p-0.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => {
                  if (inputMode !== "local") {
                    setInputMode("local");
                    setAmountText(String(Math.max(1, Math.round(localValue))));
                  }
                }}
                className={`rounded-[2px] px-2 py-0.5 font-semibold uppercase ${
                  inputMode === "local" ? "bg-forest text-ivory" : "text-inkSecondary"
                }`}
              >
                {currency.code.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (inputMode !== "usd") {
                    setInputMode("usd");
                    setAmountText(String(Math.max(1, Math.round(usdValue))));
                  }
                }}
                className={`rounded-[2px] px-2 py-0.5 font-semibold uppercase ${
                  inputMode === "usd" ? "bg-forest text-ivory" : "text-inkSecondary"
                }`}
              >
                USD
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[13px] text-inkSecondary">
              {inputMode === "local" ? currency.symbol.trim() : "$"}
            </span>
            <input
              type="number"
              min="1"
              step="any"
              value={amountText}
              onChange={(e) => setAmountText(e.target.value)}
              className="h-11 w-full rounded-control border border-borderRule bg-ivory pl-9 pr-3 font-mono text-[14px] tabular-nums text-forest focus:border-forest focus:bg-sheet focus:outline-none"
            />
          </div>
          <span className="font-mono text-[12px] tabular-nums text-inkSecondary shrink-0">
            {inputMode === "local"
              ? `≈ $${usdValue.toFixed(2)}`
              : `≈ ${currency.symbol}${Math.round(localValue).toLocaleString()}`}
          </span>
        </div>
      </div>

      {/* Settlement Asset Selector (Pay With / Receive In) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-inkSecondary">
            {tradeSide === "buy" ? "Pay With (Solana Wallet)" : "Receive In (Solana Wallet)"}
          </span>
          {connected && (
            <button
              type="button"
              onClick={fetchBalances}
              className="inline-flex items-center gap-1 font-mono text-[11px] text-ochre hover:underline"
            >
              <RefreshCw className={`h-3 w-3 ${loadingBal ? "animate-spin" : ""}`} />
              Refresh
            </button>
          )}
        </div>
        <div
          className={`grid gap-1.5 rounded-control border border-borderRule bg-sheetAlt p-1 font-mono text-[11px] ${
            settlementOptions.length === 3 ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          {settlementOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setAssetKey(opt.key)}
              className={`h-8 rounded-[2px] font-semibold transition-colors ${
                selectedAsset.key === opt.key
                  ? "bg-forest text-ivory"
                  : "text-inkSecondary hover:text-forest"
              }`}
            >
              {opt.symbol}
            </button>
          ))}
        </div>
        {connected && (
          <div className="flex items-center justify-between font-mono text-[11px] text-inkSecondary">
            <span>
              Wallet {selectedAsset.symbol}:{" "}
              <strong className="text-forest">{walletAssetBal.toFixed(4)}</strong>
            </span>
            <span>
              {stock.symbol}:{" "}
              <strong className="text-forest">{walletStockBal.toFixed(4)}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Live Jupiter Quote Box */}
      <div className="rounded-[4px] border border-borderRule bg-ivory/80 p-3.5 text-[12px] space-y-2">
        <div className="flex justify-between gap-2">
          <span className="text-inkSecondary">
            {tradeSide === "buy" ? "You Pay" : `You Sell (${stock.symbol})`}
          </span>
          <span className="font-mono font-semibold tabular-nums text-forest">
            {tradeSide === "buy"
              ? `${inputUiAmount.toFixed(selectedAsset.key === "SOL" ? 4 : 2)} ${selectedAsset.symbol}`
              : `${inputUiAmount.toFixed(6)} ${stock.symbol}`}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-inkSecondary">
            {tradeSide === "buy"
              ? `You Receive (${stock.symbol})`
              : `You Receive (${selectedAsset.symbol})`}
          </span>
          <span className="font-mono font-semibold tabular-nums text-gainText">
            {quoteLoading
              ? "Quoting..."
              : outputUiAmount !== null
              ? tradeSide === "buy"
                ? `${outputUiAmount.toFixed(6)} shares`
                : `${outputUiAmount.toFixed(selectedAsset.key === "SOL" ? 4 : 2)} ${selectedAsset.symbol}`
              : "—"}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-inkSecondary">Price Impact</span>
          <span className="font-mono tabular-nums text-inkSecondary">
            {quote ? `${quote.priceImpactPct.toFixed(2)}%` : "—"}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-inkSecondary">Route</span>
          <span className="text-inkSecondary truncate">{quote ? quote.routeLabel : "Jupiter"}</span>
        </div>
      </div>

      {quoteError && (
        <div className="rounded-[4px] border border-lossText/30 bg-lossBg px-3 py-2 text-[12px] text-lossText">
          {quoteError}
        </div>
      )}

      {!connected ? (
        <div className="rounded-[4px] border border-borderRule bg-sheetAlt/60 p-3.5 text-center text-[12px] text-inkSecondary">
          Connect your Solana wallet in the top bar to {tradeSide === "buy" ? "buy" : "sell"}{" "}
          fractional {stock.company} shares.
        </div>
      ) : (
        <button
          type="button"
          disabled={!quote || quoteLoading}
          onClick={() => {
            setTxStage("idle");
            setTxError(null);
            setReviewOpen(true);
          }}
          className="h-11 w-full rounded-control bg-ochre text-[13px] font-semibold uppercase tracking-wider text-white hover:bg-ochreHover disabled:bg-disabledBg disabled:text-disabledText transition-colors"
        >
          {quoteLoading
            ? "Fetching Live Quote..."
            : tradeSide === "buy"
            ? `Review Buy (${currency.symbol}${Math.round(localValue).toLocaleString()} of ${stock.symbol})`
            : `Review Sell (${inputUiAmount.toFixed(4)} ${stock.symbol} → ${selectedAsset.symbol})`}
        </button>
      )}

      {/* Review & Confirm Modal */}
      {reviewOpen && quote && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-forest/45 p-4 sm:items-center">
          <div className="w-full max-w-[460px] rounded-[6px] border-2 border-forest bg-sheet p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-borderRule pb-2.5">
              <h3 className="font-mono text-[14px] font-semibold uppercase text-forest">
                {tradeSide === "buy"
                  ? "Confirm Fractional Stock Buy"
                  : "Confirm Fractional Stock Sale"}
              </h3>
              <span className="font-mono text-[11px] text-inkSecondary">
                {quoteAgeSec >= 30 ? "Expired" : `Valid: ${Math.max(0, 30 - quoteAgeSec)}s`}
              </span>
            </div>

            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-inkSecondary">Stock</span>
                <span className="font-semibold text-forest">
                  {stock.company} ({stock.symbol})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-inkSecondary">
                  {tradeSide === "buy" ? "Paying" : "Selling"}
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {tradeSide === "buy"
                    ? `${inputUiAmount.toFixed(selectedAsset.key === "SOL" ? 4 : 2)} ${selectedAsset.symbol}`
                    : `${inputUiAmount.toFixed(6)} ${stock.symbol}`}{" "}
                  (≈ {currency.symbol}
                  {Math.round(localValue).toLocaleString()})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-inkSecondary">Estimated Output</span>
                <span className="font-mono font-semibold tabular-nums text-gainText">
                  {outputUiAmount !== null
                    ? tradeSide === "buy"
                      ? `${outputUiAmount.toFixed(6)} ${stock.symbol}`
                      : `${outputUiAmount.toFixed(selectedAsset.key === "SOL" ? 4 : 2)} ${selectedAsset.symbol}`
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-inkSecondary">Minimum Received</span>
                <span className="font-mono tabular-nums text-inkSecondary">
                  {minOutputUiAmount !== null
                    ? tradeSide === "buy"
                      ? `${minOutputUiAmount.toFixed(6)} ${stock.symbol}`
                      : `${minOutputUiAmount.toFixed(selectedAsset.key === "SOL" ? 4 : 2)} ${selectedAsset.symbol}`
                    : "—"}
                </span>
              </div>
            </div>

            {txStage === "confirmed" && txSig && (
              <div className="rounded-[4px] border border-gainText/30 bg-gainBg p-3 text-[12px] text-gainText space-y-1">
                <div className="font-semibold">
                  {tradeSide === "buy"
                    ? `Purchase Confirmed — Fractional ${stock.symbol} Delivered`
                    : `Sale Confirmed — ${selectedAsset.symbol} Delivered to Your Wallet`}
                </div>
                <a
                  href={`https://solscan.io/tx/${txSig}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono underline"
                >
                  View Receipt on Solscan ({txSig.slice(0, 8)}...)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}

            {txError && (
              <div className="rounded-[4px] border border-lossText/30 bg-lossBg p-3 text-[12px] text-lossText">
                {txError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                className="h-10 rounded-control border border-borderRule px-4 text-[13px] font-medium text-inkSecondary hover:bg-sheetAlt"
              >
                {txStage === "confirmed" ? "Done" : "Cancel"}
              </button>
              {txStage !== "confirmed" &&
                (quoteAgeSec >= 30 ? (
                  <button
                    type="button"
                    onClick={() => setAmountText((v) => v)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-control bg-forest px-4 text-[13px] font-medium text-ivory"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Refresh Quote
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={
                      txStage === "building" || txStage === "signing" || txStage === "confirming"
                    }
                    onClick={handleConfirmSwap}
                    className="h-10 rounded-control bg-ochre px-4 text-[13px] font-semibold text-white hover:bg-ochreHover disabled:bg-disabledBg disabled:text-disabledText"
                  >
                    {txStage === "building"
                      ? "Preparing..."
                      : txStage === "signing"
                      ? "Approve in Wallet..."
                      : txStage === "confirming"
                      ? "Confirming..."
                      : "Confirm & Sign"}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
