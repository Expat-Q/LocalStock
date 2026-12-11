"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface CustomSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  logoUrl?: string;
  symbolBadge?: string;
}

interface CustomSelectProps {
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
}

export function CustomSelect({
  value,
  options,
  onChange,
  ariaLabel,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className={`flex h-11 w-full items-center justify-between gap-2.5 rounded-control border px-3 text-left transition-colors ${
          open
            ? "border-forest bg-sheet ring-1 ring-forest/15"
            : "border-borderRule bg-ivory hover:border-forest/60 hover:bg-sheet"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {selected.logoUrl ? (
            <img
              src={selected.logoUrl}
              alt={selected.label}
              className="h-6 w-6 shrink-0 rounded-full border border-borderRule bg-sheet object-cover"
            />
          ) : selected.symbolBadge ? (
            <span className="flex h-6 min-w-[28px] shrink-0 items-center justify-center rounded-[3px] border border-borderRule bg-sheet px-1.5 font-mono text-[11px] font-bold text-forest">
              {selected.symbolBadge}
            </span>
          ) : null}

          <span className="truncate text-[14px] font-medium text-forest">
            {selected.label}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {selected.badge && (
            <span className="rounded-[3px] border border-borderRule bg-sheetAlt px-1.5 py-0.5 font-mono text-[10px] font-semibold text-inkSecondary">
              {selected.badge}
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-inkSecondary transition-transform duration-150 ${
              open ? "rotate-180 text-forest" : ""
            }`}
          />
        </div>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 max-h-72 overflow-y-auto rounded-[6px] border border-forest/25 bg-sheet py-1 shadow-lg"
        >
          {options.map((opt) => {
            const isSelected = opt.value === selected.value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? "bg-ivory text-forest"
                      : "text-forest hover:bg-ivory/70"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {opt.logoUrl ? (
                      <img
                        src={opt.logoUrl}
                        alt={opt.label}
                        className="h-6 w-6 shrink-0 rounded-full border border-borderRule bg-sheet object-cover"
                      />
                    ) : opt.symbolBadge ? (
                      <span className="flex h-6 min-w-[28px] shrink-0 items-center justify-center rounded-[3px] border border-borderRule bg-sheetAlt px-1.5 font-mono text-[11px] font-bold text-forest">
                        {opt.symbolBadge}
                      </span>
                    ) : null}

                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-forest">
                        {opt.label}
                      </div>
                      {opt.sublabel && (
                        <div className="truncate text-[11px] text-inkSecondary">
                          {opt.sublabel}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {opt.badge && (
                      <span className="rounded-[3px] border border-borderRule bg-sheetAlt px-1.5 py-0.5 font-mono text-[10px] font-semibold text-inkSecondary">
                        {opt.badge}
                      </span>
                    )}
                    {isSelected && <Check className="h-3.5 w-3.5 text-gainText" />}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
