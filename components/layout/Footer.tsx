import { Layers } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-10 text-center print:hidden opacity-30 dark:opacity-20">
      <div className="flex items-center justify-center gap-2 font-bold uppercase text-[9px] tracking-[0.3em]">
        <Layers className="w-3 h-3" />
        SecurePrints Core 1.0
      </div>
    </footer>
  );
}
