"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading,
      disabled,
      children,
      className = "",
      ...props
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-bold rounded-2xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
    const variants = {
      primary:
        "bg-black text-white hover:bg-black/90 shadow-lg",
      secondary:
        "bg-white border border-black/10 hover:border-black/20 text-[#1C1C1E] shadow-sm",
      ghost: "hover:bg-black/5 text-[#1C1C1E]",
      danger: "bg-red-500 text-white hover:bg-red-600 shadow-md",
    };
    const sizes = {
      sm: "h-9 px-4 text-[13px]",
      md: "h-11 px-6 text-[14px]",
      lg: "h-14 px-8 text-[16px]",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : children}
      </button>
    );
  }
);

Button.displayName = "Button";
