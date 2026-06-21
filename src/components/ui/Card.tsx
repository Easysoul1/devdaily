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
  default: "bg-white",
  glass: "bg-white/70 backdrop-blur-xl border border-white/20",
  bordered: "bg-white border border-[#E8EAF0]",
  elevated: "bg-white shadow-lg shadow-black/5",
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
        "rounded-2xl p-6 transition-all duration-300",
        cardVariants[variant],
        hover && "cursor-pointer hover:shadow-xl hover:shadow-purple-500/5 hover:-translate-y-0.5",
        className
      )}
      whileHover={hover ? { y: -4, transition: { type: "spring", stiffness: 300 } } : undefined}
    >
      {children}
    </motion.div>
  );
}
