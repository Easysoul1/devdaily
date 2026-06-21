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
    "bg-[#171717] text-white hover:bg-[#333333] shadow-sm",
  secondary:
    "bg-white text-[#171717] border border-[#E5E5E5] hover:border-[#171717]/30 hover:bg-[#F5F5F7] shadow-sm",
  outline:
    "border-2 border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-white",
  ghost: "text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F7]",
};

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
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
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 cursor-pointer",
    variants[variant],
    sizes[size],
    className
  );

  return (
    <motion.button
      className={classes}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </motion.button>
  );
}
