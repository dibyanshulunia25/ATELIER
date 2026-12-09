"use client";

import React, { useEffect, useRef, useState } from "react";
import { IglooHeroCanvas } from "@/components/tabs/tab6/IglooHeroCanvas";

interface OrbitalChapter {
  id: number;
  angle: string;
  code: string;
  title: string;
  description: string;
  metric: string;
}

const CHAPTERS: readonly OrbitalChapter[] = [
  {
    id: 0,
    angle: "000°",
    code: "CHAPTER_01 // THE HABITAT",
    title: "Building the largest onchain consumer ecosystem.",
    description:
      "Scroll continuously to orbit the sub-zero habitat. A single 360° camera crane sweeps around the geodesic ice structure in an infinite loop.",
    metric: "LAT 71.2906° N // -24.6 °C",
  },
  {
    id: 1,
    angle: "090°",
    code: "CHAPTER_02 // CONSUMER IP",
    title: "Physical collectibles meet native digital identity.",
    description:
      "Retail shelf presence across global storefronts paired with verifiable provenance and frictionless onboarding for mainstream audiences.",
    metric: "1.4B+ GLOBAL IMPRESSIONS",
  },
  {
    id: 2,
    angle: "180°",
    code: "CHAPTER_03 // ABSTRACT L2",
    title: "Sub-second consumer rollup architecture.",
    description:
      "Purpose-built Layer 2 infrastructure engineered for native account abstraction, passkey signing, and zero-friction cultural apps.",
    metric: "FINALITY < 400 MS",
  },
  {
    id: 3,
    angle: "270°",
    code: "CHAPTER_04 // SPATIAL ENGINE",
    title: "Real-time glacial shaders at 60 frames per second.",
    description:
      "Procedural Arctic terrain, crystalline shard physics, and atmospheric fog—returning seamlessly back to 000° as you continue scrolling.",
    metric: "INFINITE ORBIT // LOOP ∞",
  },
] as const;

export function IglooTab() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [azimuthDeg, setAzimuthDeg] = useState<number>(0);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    // Start slightly past 0 so user can scroll up or down immediately
    el.scrollTop = 2;

    const handleScroll = () => {
      const singleLoopHeight = el.scrollHeight - el.clientHeight;
      if (singleLoopHeight <= 0) return;

      // Seamless infinite wrap:
      // There are 5 sections total (4 chapters + 1 cloned Chapter 0 at the end).
      // One full 360° loop = 4/5 of total scrollable range.
      const loopSpan = (el.scrollHeight / 5) * 4;

      if (el.scrollTop >= loopSpan) {
        el.scrollTop = el.scrollTop - loopSpan;
      } else if (el.scrollTop <= 0) {
        el.scrollTop = loopSpan - 2;
      }

      const progress = Math.max(0, Math.min(1, el.scrollTop / loopSpan));
      scrollProgressRef.current = progress;

      const deg = Math.round(progress * 360) % 360;
      setAzimuthDeg(deg);

      const chapterIdx = Math.min(3, Math.floor(progress * 4));
      setActiveChapter(chapterIdx);
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  const jumpToChapter = (index: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const sectionHeight = el.scrollHeight / 5;
    el.scrollTo({
      top: index * sectionHeight + 4,
      behavior: "smooth",
    });
  };

  // Render 4 chapters + cloned Chapter 0 at the bottom for seamless infinite loop
  const loopedChapters = [...CHAPTERS, CHAPTERS[0]];
  const currentMeta = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  return (
    <div
      className="relative h-screen w-full overflow-x-hidden overflow-y-hidden text-[var(--ink)]"
      style={{ backgroundColor: "var(--bg)" }}
    >
      {/* Fixed Full-Bleed 3D Glacial Motion-Picture Canvas */}
      <div className="pointer-events-auto fixed inset-0 z-0">
        <IglooHeroCanvas scrollProgressRef={scrollProgressRef} />
      </div>

      {/* Fixed Minimalist Cold Sci-Fi HUD */}
      <header
        className="pointer-events-none fixed left-0 right-0 top-0 z-20 flex items-center justify-between border-b px-5 py-4 backdrop-blur-md sm:px-10"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg) 72%, transparent)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="inline-block h-2.5 w-2.5 rotate-45 border"
            style={{
              borderColor: "var(--accent)",
              backgroundColor: "var(--accent)",
            }}
          />
          <h1 className="font-display text-base font-bold tracking-tight sm:text-lg">
            SUBZERO {"//"} IGLOO
          </h1>
        </div>

        <div className="flex items-center gap-5 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
          <span className="hidden sm:inline">{currentMeta.metric}</span>
          <span className="font-semibold tabular-nums text-[var(--accent)]">
            ORBIT {String(azimuthDeg).padStart(3, "0")}°
          </span>
        </div>
      </header>

      {/* Right-Edge Orbital Chapter Rail */}
      <aside
        aria-label="Orbital Chapters"
        className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 sm:right-8 md:flex"
      >
        {CHAPTERS.map((ch) => {
          const isCurrent = ch.id === activeChapter;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(ch.id)}
              className="group flex cursor-pointer items-center justify-end gap-2.5 text-right text-[10px] tracking-widest transition-opacity"
              style={{
                color: isCurrent ? "var(--accent)" : "var(--ink-muted)",
                opacity: isCurrent ? 1 : 0.65,
              }}
            >
              <span className="hidden group-hover:inline">{ch.angle}</span>
              <span
                className="block h-2 w-2 border transition-all"
                style={{
                  borderColor: isCurrent
                    ? "var(--accent)"
                    : "var(--border-hairline)",
                  backgroundColor: isCurrent ? "var(--accent)" : "transparent",
                  transform: isCurrent ? "rotate(45deg) scale(1.2)" : "none",
                }}
              />
            </button>
          );
        })}
      </aside>

      {/* Infinite Scroll Motion-Picture Track */}
      <div
        ref={scrollContainerRef}
        className="relative z-10 h-screen w-full overflow-x-hidden overflow-y-auto"
        style={{ scrollbarWidth: "none" }}
      >
        {loopedChapters.map((ch, idx) => (
          <section
            key={`${ch.id}-${idx}`}
            className="flex h-screen w-full items-end px-4 pb-28 pt-20 sm:items-center sm:px-12 sm:pb-0 sm:pt-20"
          >
            <div
              className="w-full max-w-lg border p-5 backdrop-blur-md sm:p-8"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--bg) 68%, transparent)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[var(--accent)]">
                <span>{ch.code}</span>
                <span>{ch.angle}</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold leading-[1.05] tracking-[-0.02em] sm:text-4xl">
                {ch.title}
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
                {ch.description}
              </p>
              <div
                className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[10px] uppercase tracking-widest text-[var(--ink-muted)]"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <span className="whitespace-nowrap">Scroll to orbit ∞</span>
                <span className="whitespace-nowrap text-[var(--ink)]">{ch.metric}</span>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
