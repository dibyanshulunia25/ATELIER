"use client";

import React from "react";
import { motion } from "framer-motion";
import { STUDIO_TABS, type TabId } from "@/lib/tabs";

interface FloatingSwitcherProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

export function FloatingSwitcher({
  activeTab,
  onSelectTab,
}: FloatingSwitcherProps) {
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = STUDIO_TABS[(index + 1) % STUDIO_TABS.length];
      onSelectTab(next.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev =
        STUDIO_TABS[(index - 1 + STUDIO_TABS.length) % STUDIO_TABS.length];
      onSelectTab(prev.id);
    }
  };

  return (
    <nav
      aria-label="ATELIER 05 Studio Switcher"
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 max-w-[calc(100vw-1.5rem)]"
    >
      <div
        role="tablist"
        aria-label="Product Showcases"
        className="flex items-center gap-1 rounded-full border px-1.5 py-1.5 shadow-lg backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--surface) 88%, transparent)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <span
          className="hidden sm:inline-flex items-center px-2.5 text-[10px] font-semibold tracking-[0.18em] uppercase select-none"
          style={{
            color: "var(--ink-muted)",
            fontFamily: "var(--font-jetbrains-mono)",
          }}
        >
          ATELIER//05
        </span>

        {STUDIO_TABS.map((tab, idx) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`studio-panel-${tab.id}`}
              id={`studio-tab-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="relative cursor-pointer rounded-full px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none"
              style={{
                color: isActive ? "var(--accent-ink)" : "var(--ink)",
                fontFamily: "var(--font-jetbrains-mono)",
              }}
            >
              {isActive && (
                <motion.span
                  layoutId="atelier-tab-pill"
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-[10px] opacity-75">{tab.code}</span>
                <span className={isActive ? "inline" : "hidden md:inline"}>
                  {tab.shortName}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
