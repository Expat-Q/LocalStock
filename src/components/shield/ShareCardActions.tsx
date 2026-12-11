"use client";

import React, { useState } from "react";
import { Download, Share2, Link2, Check } from "lucide-react";
import type { FiatCurrencyMeta, TokenizedStockMeta } from "@/lib/catalog";
import type { InflationShieldReport } from "@/lib/shield-math";

interface ShareCardActionsProps {
  stock: TokenizedStockMeta;
  currency: FiatCurrencyMeta;
  report: InflationShieldReport;
  fxRateLocalPerUsd: number;
}

export function ShareCardActions({
  stock,
  currency,
  report,
  fxRateLocalPerUsd,
}: ShareCardActionsProps) {
  const [downloading, setDownloading] = useState(false);
  const [copiedBlink, setCopiedBlink] = useState(false);

  function handleCopyBlink() {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const blinkUrl = `${origin}/blink/${stock.symbol}`;
    navigator.clipboard.writeText(blinkUrl);
    setCopiedBlink(true);
    setTimeout(() => setCopiedBlink(false), 2000);
  }

  function renderShareCardPng(): string {
    const W = 1200;
    const H = 675;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    // Warm Ivory Banknote Background
    ctx.fillStyle = "#FAF8F4";
    ctx.fillRect(0, 0, W, H);

    // Outer & Inner Editorial Frame
    ctx.strokeStyle = "#14231D";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.strokeStyle = "#D5CEC0";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 34, W - 68, H - 68);

    // Top Brand Header
    ctx.fillStyle = "#9A6B1E";
    ctx.font = "600 16px monospace";
    ctx.fillText(
      `LOCALSTOCK  ·  PURCHASING POWER STATEMENT  ·  ${currency.country.toUpperCase()} (${currency.code.toUpperCase()})`,
      64,
      82
    );

    // Main Headline
    ctx.fillStyle = "#14231D";
    ctx.font = "700 40px sans-serif";
    ctx.fillText(`${stock.company} (${stock.symbol}) vs. ${currency.name}`, 64, 134);

    // Subtitle
    const cadenceLabel = report.cadence === "weekly" ? "week" : "month";
    const unitLabel = report.cadence === "weekly" ? "weeks" : "months";
    ctx.fillStyle = "#4B5953";
    ctx.font = "500 18px monospace";
    ctx.fillText(
      `Saving ${currency.symbol}${report.monthlyDepositLocal.toLocaleString()}/${cadenceLabel} for ${report.monthsTested} ${unitLabel}  ·  Live FX: $1 = ${currency.symbol}${fxRateLocalPerUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
      64,
      168
    );

    // Verdict Banner
    const isWin = report.verdict === "STOCK_PROTECTED";
    const badgeX = 64;
    const badgeY = 196;
    const badgeW = W - 128;
    const badgeH = 72;

    ctx.fillStyle = isWin ? "#ECFDF3" : "#FEF2F2";
    ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
    ctx.strokeStyle = isWin ? "#166534" : "#991B1B";
    ctx.lineWidth = 2;
    ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);

    const sign = report.netGainLocal >= 0 ? "+" : "-";
    const verdictHeadline = isWin ? "STOCK PROTECTED SAVINGS" : "LOCAL CASH HELD BETTER";
    ctx.fillStyle = isWin ? "#166534" : "#991B1B";
    ctx.font = "700 26px monospace";
    ctx.fillText(
      `${verdictHeadline}: ${sign}${currency.symbol}${Math.abs(report.netGainLocal).toLocaleString()} (${report.netGainPct >= 0 ? "+" : ""}${report.netGainPct.toFixed(2)}%)`,
      badgeX + 24,
      badgeY + 46
    );

    // 3 KPI Ledger Cards
    const cardY = 292;
    const cardH = 112;
    const gap = 20;
    const cardW = (W - 128 - gap * 2) / 3;

    const kpis = [
      {
        label: `SAVED IN ${stock.company.toUpperCase()}`,
        value: `${currency.symbol}${report.endingStockValueLocal.toLocaleString()}`,
        sub: `Worth $${report.endingStockValueUsd.toLocaleString()} (${report.totalSharesOwned.toFixed(4)} ${stock.symbol})`,
        color: "#166534",
      },
      {
        label: "KEPT IN LOCAL CASH",
        value: `${currency.symbol}${report.totalCashDepositedLocal.toLocaleString()}`,
        sub: `${report.monthsTested} deposits of ${currency.symbol}${report.monthlyDepositLocal.toLocaleString()}`,
        color: "#365573",
      },
      {
        label: "NET DIFFERENCE",
        value: `${sign}${currency.symbol}${Math.abs(report.netGainLocal).toLocaleString()}`,
        sub: `FX move: ${report.fxChangePct >= 0 ? "+" : ""}${report.fxChangePct.toFixed(1)}% (${currency.code.toUpperCase()}/USD)`,
        color: report.netGainLocal >= 0 ? "#166534" : "#991B1B",
      },
    ];

    kpis.forEach((k, idx) => {
      const x = 64 + idx * (cardW + gap);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(x, cardY, cardW, cardH);
      ctx.strokeStyle = "#D5CEC0";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, cardY, cardW, cardH);

      ctx.fillStyle = "#4B5953";
      ctx.font = "600 13px monospace";
      ctx.fillText(k.label, x + 20, cardY + 30);

      ctx.fillStyle = k.color;
      ctx.font = "700 30px monospace";
      ctx.fillText(k.value, x + 20, cardY + 68);

      ctx.fillStyle = "#4B5953";
      ctx.font = "500 13px monospace";
      ctx.fillText(k.sub, x + 20, cardY + 95);
    });

    // Mini Historical Line Chart
    const chartX = 64;
    const chartY = 426;
    const chartW = W - 128;
    const chartH = 156;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(chartX, chartY, chartW, chartH);
    ctx.strokeStyle = "#D5CEC0";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(chartX, chartY, chartW, chartH);

    // Chart Legend
    ctx.fillStyle = "#166534";
    ctx.font = "600 13px monospace";
    ctx.fillText(`━ Saved in ${stock.company}`, chartX + 18, chartY + 24);
    ctx.fillStyle = "#365573";
    ctx.fillText("┄ Kept in Local Cash", chartX + 260, chartY + 24);

    if (report.series.length > 1) {
      const vals = report.series.flatMap((p) => [p.stockValueLocal, p.cashSavedLocal]);
      const minV = Math.min(...vals) * 0.95;
      const maxV = Math.max(...vals) * 1.05 || 1;
      const plotX = chartX + 24;
      const plotY = chartY + 38;
      const plotW = chartW - 48;
      const plotH = chartH - 56;

      const toX = (i: number) => plotX + (i / (report.series.length - 1)) * plotW;
      const toY = (v: number) => plotY + plotH - ((v - minV) / (maxV - minV || 1)) * plotH;

      // Subtle gridlines
      ctx.strokeStyle = "#EAE5DA";
      ctx.lineWidth = 1;
      for (let g = 0; g <= 2; g++) {
        const gy = plotY + (g / 2) * plotH;
        ctx.beginPath();
        ctx.moveTo(plotX, gy);
        ctx.lineTo(plotX + plotW, gy);
        ctx.stroke();
      }

      // Cash Saved Line (dashed slate blue)
      ctx.save();
      ctx.strokeStyle = "#365573";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      report.series.forEach((p, i) => {
        const x = toX(i);
        const y = toY(p.cashSavedLocal);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      // Stock Value Line (solid forest green)
      ctx.strokeStyle = "#166534";
      ctx.lineWidth = 3;
      ctx.beginPath();
      report.series.forEach((p, i) => {
        const x = toX(i);
        const y = toY(p.stockValueLocal);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Footer Attribution
    ctx.fillStyle = "#4B5953";
    ctx.font = "500 14px monospace";
    ctx.fillText(
      "Powered by CoinGecko Multi-Currency API  ·  Tokenized U.S. Stocks (xStocks) on Solana",
      64,
      622
    );
    ctx.fillStyle = "#14231D";
    ctx.font = "700 14px monospace";
    ctx.textAlign = "right";
    ctx.fillText("localstock", W - 64, 622);

    return canvas.toDataURL("image/png");
  }

  function handleDownload() {
    setDownloading(true);
    try {
      const dataUrl = renderShareCardPng();
      if (!dataUrl) return;
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `localstock-${currency.code}-${stock.symbol.toLowerCase()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  }

  function handleShareToX() {
    const sign = report.netGainLocal >= 0 ? "+" : "-";
    const cadenceLabel = report.cadence === "weekly" ? "week" : "month";
    const text = `My ${currency.country} Purchasing Power Check on @LocalStock:\n\nSaving ${currency.symbol}${report.monthlyDepositLocal.toLocaleString()}/${cadenceLabel} in ${stock.company} (${stock.symbol}) vs. ${currency.name}:\n• In ${stock.company}: ${currency.symbol}${report.endingStockValueLocal.toLocaleString()}\n• In Cash: ${currency.symbol}${report.totalCashDepositedLocal.toLocaleString()}\n• Net Difference: ${sign}${currency.symbol}${Math.abs(report.netGainLocal).toLocaleString()} (${report.netGainPct >= 0 ? "+" : ""}${report.netGainPct.toFixed(1)}%)\n\nLive data via @coingecko API · Trade fractional U.S. stocks on @solana`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className="inline-flex h-9 items-center gap-1.5 rounded-control border border-forest bg-forest px-3.5 font-mono text-[11px] font-semibold uppercase text-ivory hover:bg-forestHover transition-colors"
      >
        <Download className="h-3.5 w-3.5" />
        {downloading ? "Exporting..." : "Download Share Card"}
      </button>
      <button
        type="button"
        onClick={handleCopyBlink}
        className="inline-flex h-9 items-center gap-1.5 rounded-control border border-borderRule bg-sheet px-3.5 font-mono text-[11px] font-semibold uppercase text-forest hover:border-forest transition-colors"
      >
        {copiedBlink ? <Check className="h-3.5 w-3.5 text-gainText" /> : <Link2 className="h-3.5 w-3.5" />}
        {copiedBlink ? "Blink Copied" : "Copy Solana Blink"}
      </button>
      <button
        type="button"
        onClick={handleShareToX}
        className="inline-flex h-9 items-center gap-1.5 rounded-control border border-borderRule bg-sheet px-3.5 font-mono text-[11px] font-semibold uppercase text-forest hover:border-forest transition-colors"
      >
        <Share2 className="h-3.5 w-3.5" />
        Post to X
      </button>
    </div>
  );
}
