"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";

type IconComponentType = React.ElementType<{ className?: string }>;

export interface InteractiveMenuItem {
  label: string;
  icon: IconComponentType;
  href: string;
}

export interface InteractiveMenuProps {
  items?: InteractiveMenuItem[];
  activeHref?: string;
  accentColor?: string;
  className?: string;
  onNavigate?: (href: string, index: number) => void;
}

export function InteractiveMenu({
  items,
  activeHref,
  accentColor,
  className = "",
  onNavigate,
}: InteractiveMenuProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevActiveHref, setPrevActiveHref] = useState(activeHref);
  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevItemsLength = useRef(0);

  const finalItems = useMemo(() => {
    const isValid =
      items && Array.isArray(items) && items.length >= 2 && items.length <= 5;
    if (!isValid) {
      return [
        { label: "paths", icon: EmptyIcon, href: "#" },
        { label: "features", icon: EmptyIcon, href: "#" },
        { label: "about", icon: EmptyIcon, href: "#" },
      ] as InteractiveMenuItem[];
    }
    return items;
  }, [items]);

  // Sync activeIndex with activeHref by adjusting state during render (avoids an effect).
  if (activeHref !== prevActiveHref) {
    setPrevActiveHref(activeHref);
    if (activeHref) {
      const idx = finalItems.findIndex((item) => item.href === activeHref);
      if (idx >= 0) {
        setActiveIndex(idx);
      }
    }
  }

  // Reset activeIndex if items change and current index is out of bounds
  useEffect(() => {
    if (finalItems.length !== prevItemsLength.current && activeIndex >= finalItems.length) {
      setActiveIndex(0);
    }
    prevItemsLength.current = finalItems.length;
  }, [finalItems, activeIndex]);

  const setLineWidth = useCallback(() => {
    const activeItemElement = itemRefs.current[activeIndex];
    const activeTextElement = textRefs.current[activeIndex];

    if (activeItemElement && activeTextElement) {
      const textWidth = activeTextElement.offsetWidth;
      activeItemElement.style.setProperty("--lineWidth", `${textWidth}px`);
    }
  }, [activeIndex]);

  useEffect(() => {
    setLineWidth();
    window.addEventListener("resize", setLineWidth);
    return () => window.removeEventListener("resize", setLineWidth);
  }, [setLineWidth, finalItems]);

  // Recalculate when activeIndex changes
  useEffect(() => {
    setLineWidth();
  }, [activeIndex, setLineWidth]);

  const handleItemClick = useCallback(
    (index: number) => {
      setActiveIndex(index);
      onNavigate?.(finalItems[index].href, index);
    },
    [finalItems, onNavigate]
  );

  const navStyle = useMemo(() => {
    return {
      "--component-active-color": accentColor || "var(--color-accent, #2563EB)",
    } as React.CSSProperties;
  }, [accentColor]);

  return (
    <nav
      className={`interactive-menu ${className}`}
      role="navigation"
      style={navStyle}
    >
      {finalItems.map((item, index) => {
        const isActive = index === activeIndex;
        const IconComponent = item.icon;

        return (
          <button
            key={item.label}
            type="button"
            className={`interactive-menu__item ${isActive ? "active" : ""}`}
            onClick={() => handleItemClick(index)}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
          >
            <span className="interactive-menu__icon">
              <IconComponent className="interactive-menu__icon-svg" />
            </span>
            <strong
              className={`interactive-menu__text ${isActive ? "active" : ""}`}
              ref={(el) => {
                textRefs.current[index] = el;
              }}
            >
              {item.label}
            </strong>
          </button>
        );
      })}
    </nav>
  );
}

function EmptyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}
