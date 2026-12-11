"use client";

import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { ShieldSeriesPoint } from "@/lib/shield-math";

interface ShieldChartProps {
  series: ShieldSeriesPoint[];
  currencySymbol: string;
  stockCompany: string;
}

export function ShieldChart({ series, currencySymbol, stockCompany }: ShieldChartProps) {
  if (series.length === 0) {
    return (
      <div className="border border-borderRule bg-sheetAlt/50 p-6 text-center text-[13px] text-inkSecondary">
        No historical price points available for this selection.
      </div>
    );
  }

  return (
    <div className="rounded-[6px] border border-borderRule bg-sheet p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-2 border-b border-borderRule pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-forest">
            Your Savings Over Time — {stockCompany} vs. Local Cash
          </h2>
          <p className="mt-0.5 text-[12px] text-inkSecondary">
            Shows what your recurring savings would be worth in your own currency
          </p>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px] shrink-0">
          <span className="text-gainText">━ Saved in {stockCompany}</span>
          <span className="text-cashBlue">━ Kept in Cash</span>
        </div>
      </div>

      <div className="h-[240px] sm:h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#EAE5DA" strokeDasharray="2 2" vertical={false} />
            <XAxis
              dataKey="dateLabel"
              tick={{ fontSize: 11, fill: "#4B5953", fontFamily: "var(--font-ibm-plex-mono)" }}
              minTickGap={34}
              axisLine={{ stroke: "#D5CEC0" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#4B5953", fontFamily: "var(--font-ibm-plex-mono)" }}
              width={66}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) =>
                v >= 1_000_000
                  ? `${currencySymbol}${(v / 1_000_000).toFixed(1)}M`
                  : v >= 1_000
                  ? `${currencySymbol}${(v / 1_000).toFixed(0)}K`
                  : `${currencySymbol}${v}`
              }
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                border: "1px solid #14231D",
                borderRadius: "3px",
                fontSize: "12px",
                fontFamily: "var(--font-ibm-plex-mono)",
              }}
              formatter={(val: number, name: string) => [
                `${currencySymbol}${Math.round(val).toLocaleString()}`,
                name === "stockValueLocal" ? `Saved in ${stockCompany}` : "Kept in Cash",
              ]}
            />
            <Line
              type="monotone"
              dataKey="stockValueLocal"
              stroke="#166534"
              strokeWidth={2.25}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="cashSavedLocal"
              stroke="#365573"
              strokeWidth={1.75}
              strokeDasharray="4 3"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
