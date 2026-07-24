"use client";

import { useEffect, useRef } from "react";

/**
 * Ambient landing backdrop for the "Signal" system.
 * A fixed, dark, cool-neutral field with two slow-drifting citron auroras,
 * a faint engineering grid, and a soft vignette. Mouse parallax nudges the
 * auroras for depth. GPU-only transforms; respects reduced motion via CSS.
 */
export function DepthBackground() {
  const auraA = useRef<HTMLDivElement>(null);
  const auraB = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (auraA.current) {
        auraA.current.style.transform = `translate3d(${x * 26}px, ${y * 26}px, 0)`;
      }
      if (auraB.current) {
        auraB.current.style.transform = `translate3d(${x * -34}px, ${y * -20}px, 0)`;
      }
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      aria-hidden
      className="fixed inset-0 -z-10 overflow-hidden bg-[var(--color-base)]"
    >
      {/* engineering grid */}
      <div
        className="absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%)",
        }}
      />

      {/* drifting auroras */}
      <div
        ref={auraA}
        className="absolute -top-40 left-1/2 h-[46rem] w-[46rem] -translate-x-1/2 rounded-full animate-drift will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(190,242,100,0.16), transparent 62%)",
          filter: "blur(30px)",
        }}
      />
      <div
        ref={auraB}
        className="absolute top-[30%] -right-40 h-[36rem] w-[36rem] rounded-full animate-drift will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(110,168,254,0.10), transparent 60%)",
          filter: "blur(40px)",
          animationDelay: "-6s",
        }}
      />

      {/* bottom vignette to settle the page */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            "linear-gradient(to top, var(--color-base), transparent)",
        }}
      />
    </div>
  );
}
