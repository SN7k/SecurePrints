"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { EXPIRY_OPTIONS } from "@/lib/constants";

interface AutoDeleteConfigProps {
  expiresInMinutes: number;
  autoDeleteOnPrint: boolean;
  onExpiryChange: (val: number) => void;
  onAutoDeleteChange: (val: boolean) => void;
}

export function AutoDeleteConfig({
  expiresInMinutes,
  autoDeleteOnPrint,
  onExpiryChange,
  onAutoDeleteChange,
}: AutoDeleteConfigProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = EXPIRY_OPTIONS.find((o) => o.value === expiresInMinutes);

  return (
    <div className="grid grid-cols-2 gap-4">
      {!autoDeleteOnPrint && (
      <div className="space-y-2">
        <label className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-widest pl-1">
          Self-Destruct Timer
        </label>
        <div ref={ref} className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="w-full h-[46px] bg-[#F2F2F7] dark:bg-white/10 rounded-[12px] px-4 text-[14px] font-bold flex items-center justify-between cursor-pointer"
          >
            <span>{selected?.label}</span>
            <ChevronDown className={`w-4 h-4 text-[#8E8E93] transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-50 rounded-[14px] overflow-hidden shadow-xl border bg-white dark:bg-[#2C2C2E] border-black/[0.06] dark:border-white/10">
              {EXPIRY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { onExpiryChange(opt.value); setOpen(false); }}
                  className={`w-full px-4 py-3 text-left text-[14px] font-bold transition-colors ${
                    opt.value === expiresInMinutes
                      ? "bg-blue-600 text-white"
                      : "hover:bg-black/5 dark:hover:bg-white/10"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      )}

      <div className={`space-y-2 ${autoDeleteOnPrint ? "col-span-2" : ""}`}>
        <label className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-widest pl-1">
          Print Policy
        </label>
        <button
          type="button"
          onClick={() => onAutoDeleteChange(!autoDeleteOnPrint)}
          className={`w-full h-[46px] flex items-center justify-center gap-2 rounded-[12px] cursor-pointer transition-all border font-bold text-[13px] ${
            autoDeleteOnPrint
              ? "bg-blue-600 border-blue-600 text-white"
              : "bg-[#F2F2F7] dark:bg-white/10 border-transparent text-[#1C1C1E] dark:text-white"
          }`}
        >
          {autoDeleteOnPrint ? "Burn after Print" : "Timer Only"}
        </button>
      </div>
    </div>
  );
}
