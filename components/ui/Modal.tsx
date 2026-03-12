"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      ref={overlayRef}
      onClick={(e) => e.target === overlayRef.current && onClose()}
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/50 animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1C1C1E] rounded-[28px] shadow-2xl w-full max-w-3xl animate-zoom-in-95 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-black/[0.05] dark:border-white/10">
          {title && (
            <h2 className="text-[17px] font-bold tracking-tight flex-1 min-w-0">{title}</h2>
          )}
          <button
            onClick={onClose}
            className="ml-auto flex-shrink-0 w-8 h-8 bg-black/5 dark:bg-white/10 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
          >
            <X className="w-4 h-4 text-black/40 dark:text-white/40" />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  );
}
