"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { VersionedTransaction } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { ArrowLeft, ExternalLink, Zap, CheckCircle2 } from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";

interface ActionButton {
  label: string;
  href: string;
  parameters?: Array<{ name: string; label: string; required?: boolean }>;
}

interface ActionMetadata {
  type: string;
  icon: string;
  title: string;
  description: string;
  label: string;
  links?: { actions?: ActionButton[] };
}

export default function BlinkPage() {
  const params = useParams<{ symbol: string }>();
  const symbol = params?.symbol || "SPYx";
  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction } = useWallet();

  const [meta, setMeta] = useState<ActionMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [customAmount, setCustomAmount] = useState("15");
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [txSig, setTxSig] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/actions/buy/${encodeURIComponent(symbol)}`);
        const json = await res.json();
        if (active && res.ok) setMeta(json as ActionMetadata);
      } catch {
        // Non-fatal
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [symbol]);

  async function executeAction(amountUsd: number) {
    setErrorMsg(null);
    setStatusMsg(null);
    setTxSig(null);

    if (!connected || !publicKey) {
      setErrorMsg("Connect your Solana wallet (Phantom, Solflare, or Backpack) in the top bar first.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(
        `/api/actions/buy/${encodeURIComponent(symbol)}?amount=${encodeURIComponent(String(amountUsd))}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ account: publicKey.toBase58() }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.transaction) {
        throw new Error(data.message || "Failed to build Solana Action transaction.");
      }

      setStatusMsg(data.message || "Approve the swap in your Solana wallet...");
      const bytes = Uint8Array.from(atob(data.transaction), (c) => c.charCodeAt(0));
      const tx = VersionedTransaction.deserialize(bytes);
      const sig = await sendTransaction(tx, connection, { skipPreflight: false });

      setTxSig(sig);
      setStatusMsg(data.message || `Purchased $${amountUsd} of ${symbol} via LocalStock Blink!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Action cancelled or failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <TopNav />

      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-center px-4 py-10 space-y-5">
        <Link
          href="/shield"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-ochre hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Open Full Purchasing Power Statement
        </Link>

        <section className="rounded-[8px] border-2 border-forest bg-sheet p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-borderRule pb-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ochre">
              <Zap className="h-3.5 w-3.5" />
              Solana Action / Blink · v2.1.3
            </span>
            <a
              href={`/api/actions/buy/${encodeURIComponent(symbol)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-inkSecondary hover:text-forest"
            >
              Action JSON <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {loading ? (
            <div className="py-10 text-center font-mono text-[12px] text-inkSecondary">
              Loading Solana Action metadata...
            </div>
          ) : meta ? (
            <>
              <div className="flex items-start gap-4">
                <img
                  src={meta.icon}
                  alt={meta.title}
                  className="h-16 w-16 shrink-0 rounded-full border border-borderRule bg-ivory object-cover"
                />
                <div className="space-y-1">
                  <h1 className="text-[20px] font-bold leading-snug text-forest">{meta.title}</h1>
                  <p className="text-[13px] leading-relaxed text-inkSecondary">
                    {meta.description}
                  </p>
                </div>
              </div>

              {/* Preset Blink Action Buttons */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {[5, 25, 50].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={busy}
                    onClick={() => executeAction(amt)}
                    className="h-11 rounded-control bg-forest font-mono text-[13px] font-bold text-ivory hover:bg-forestHover disabled:opacity-50 transition-colors"
                  >
                    Buy ${amt}
                  </button>
                ))}
              </div>

              {/* Custom USDC Action Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Math.max(1, Number(customAmount) || 5);
                  executeAction(amt);
                }}
                className="flex gap-2"
              >
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Amount in USDC"
                  className="h-11 flex-1 rounded-control border border-borderRule bg-ivory px-3.5 font-mono text-[14px] text-forest focus:border-forest focus:bg-sheet focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="h-11 rounded-control bg-ochre px-5 font-mono text-[12px] font-bold uppercase text-white hover:bg-ochreHover disabled:opacity-50 transition-colors"
                >
                  {busy ? "Building..." : `Buy ${symbol}`}
                </button>
              </form>

              {statusMsg && (
                <div className="rounded-control border border-gainText/30 bg-gainBg p-3.5 text-[12px] text-gainText space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {statusMsg}
                  </div>
                  {txSig && (
                    <a
                      href={`https://solscan.io/tx/${txSig}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono underline"
                    >
                      View Receipt on Solscan ({txSig.slice(0, 8)}...)
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="rounded-control border border-lossText/30 bg-lossBg p-3 text-[12px] text-lossText">
                  {errorMsg}
                </div>
              )}
            </>
          ) : (
            <div className="py-8 text-center text-[13px] text-lossText">
              Could not load Solana Action metadata for {symbol}.
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
