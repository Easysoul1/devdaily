"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, HelpCircle, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { InteractiveMenu, type InteractiveMenuItem } from "@/components/ui/InteractiveMenu";

const navItems: InteractiveMenuItem[] = [
  { label: "Paths", icon: BookOpen, href: "#paths" },
  { label: "How It Works", icon: HelpCircle, href: "#how-it-works" },
  { label: "Features", icon: Sparkles, href: "#features" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#paths");

  const handleNavigate = useCallback((href: string) => {
    if (href.startsWith("#")) {
      const id = href.slice(1);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        // Update URL hash without scrolling
        history.pushState(null, "", href);
      }
      setActiveHref(href);
    }
    setMobileOpen(false);
  }, []);

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/70 backdrop-blur-md border-b border-white/10"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.1 }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
          
            <span className="text-lg font-bold text-[#FAFAFA] font-display">
              Dev<span className="text-[#2563EB]">Daily</span>
            </span>
          </Link>

          {/* Desktop nav — InteractiveMenu */}
          <div className="hidden md:flex items-center">
            <InteractiveMenu
              items={navItems}
              activeHref={activeHref}
              onNavigate={handleNavigate}
            />
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              href="/onboarding"
              className="text-sm font-medium text-[#A3A3A3] hover:text-[#FAFAFA] transition-colors"
            >
              Sign In
            </Link>
            <Link href="/onboarding">
              <Button size="sm">Start Free</Button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex flex-col gap-1.5 p-2"
            aria-label="Toggle menu"
          >
            <motion.span
              className="block w-6 h-0.5 bg-white rounded-full"
              animate={mobileOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
            />
            <motion.span
              className="block w-6 h-0.5 bg-white rounded-full"
              animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }}
            />
            <motion.span
              className="block w-6 h-0.5 bg-white rounded-full"
              animate={mobileOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
            />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="md:hidden bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-white/10"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="px-4 py-6 flex flex-col gap-4">
              {navItems.map((item) => (
                <button
                  key={item.href}
                  onClick={() => handleNavigate(item.href)}
                  className="flex items-center gap-3 text-base font-medium text-[#A3A3A3] hover:text-[#FAFAFA] transition-colors"
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
              <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                <Link
                  href="/onboarding"
                  className="text-base font-medium text-[#A3A3A3] hover:text-[#FAFAFA]"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign In
                </Link>
                <Link href="/onboarding" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Start Free</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
