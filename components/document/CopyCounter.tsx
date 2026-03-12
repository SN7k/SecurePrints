"use client";

import { Minus, Plus } from "lucide-react";

interface CopyCounterProps {
  value: number;
  onChange: (delta: number) => void;
}

export function CopyCounter({ value, onChange }: CopyCounterProps) {
  return (
    <div className="flex items-center bg-[#F2F2F7] dark:bg-white/10 rounded-[10px] p-0.5">
      <button
        onClick={() => onChange(-1)}
        aria-label="Decrease copies"
        className="w-8 h-8 flex items-center justify-center hover:bg-white dark:hover:bg-white/20 rounded-[8px] transition-all active:scale-90"
      >
        <Minus className="w-4 h-4" />
      </button>
      <span className="w-8 text-center text-[13px] font-bold select-none">
        {value}
      </span>
      <button
        onClick={() => onChange(1)}
        aria-label="Increase copies"
        className="w-8 h-8 flex items-center justify-center hover:bg-white dark:hover:bg-white/20 rounded-[8px] transition-all active:scale-90"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
