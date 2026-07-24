"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "glass" | "bordered" | "elevated";
  hover?: boolean;
}

const cardVariants = {
  default: "bg-[var(--color-surface)] border border-[var(--color-line)]",
  glass: "glass",
  bordered: "bg-transparent border border-[var(--color-line)]",
  elevated:
    "bg-[var(--color-surface)] border border-[var(--color-line)] shadow-[var(--shadow-lift)]",
};

export function Card({
  children,
  className,
  variant = "default",
  hover = false,
}: CardProps) {
  return (
    <motion.div
      className={cn(
        "rounded-[var(--radius-xl)] p-6 transition-colors duration-300",
        cardVariants[variant],
        hover && "cursor-pointer hover:border-[var(--color-line-strong)]",
        className
      )}
      whileHover={hover ? { y: -4, transition: { type: "spring", stiffness: 300, damping: 24 } } : undefined}
    >
      {children}
    </motion.div>
  );
}
