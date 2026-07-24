"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}

const variants = {
  primary:
    "bg-[var(--color-signal)] text-[var(--color-signal-ink)] hover:bg-[var(--color-signal-hi)] shadow-[var(--shadow-signal)] font-semibold",
  secondary:
    "bg-[var(--color-surface-2)] text-[var(--color-ink)] border border-[var(--color-line)] hover:border-[var(--color-line-strong)] hover:bg-[var(--color-surface-3)]",
  outline:
    "border border-[var(--color-line-strong)] text-[var(--color-ink)] hover:border-[var(--color-signal)] hover:text-[var(--color-signal-hi)]",
  ghost:
    "text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-2)]",
};

const sizes = {
  sm: "px-4 py-2 text-sm rounded-lg",
  md: "px-5 py-2.5 text-[0.95rem] rounded-xl",
  lg: "px-7 py-3.5 text-base rounded-xl",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  children,
  disabled,
  onClick,
  type = "button",
}: ButtonProps) {
  return (
    <motion.button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 cursor-pointer select-none disabled:opacity-45 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.975 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </motion.button>
  );
}
