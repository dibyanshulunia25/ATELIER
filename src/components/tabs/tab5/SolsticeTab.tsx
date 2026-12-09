"use client";

import React, { useState } from "react";
import { TextEffect } from "@/components/ui/text-effect";
import { SolsticeHeroCanvas } from "@/components/tabs/tab5/SolsticeHeroCanvas";

const EXHIBITION_PIECES = [
  {
    code: "ED. 04 / 12",
    title: "Monolith Bench No. 04",
    material: "Poured Roman Travertine + Raw Brass",
    dimensions: "1840 × 440 × 410 mm",
    mass: "142 kg",
  },
  {
    code: "ED. 12 / 25",
    title: "Sconce Arc 12",
    material: "Cast Limestone + 2200K Linear Diffuser",
    dimensions: "620 × 180 × 125 mm",
    mass: "18 kg",
  },
  {
    code: "ED. 08 / 15",
    title: "Plinth Table VIII",
    material: "Board-Formed Architectural Concrete",
    dimensions: "1100 × 1100 × 320 mm",
    mass: "196 kg",
  },
] as const;

export function SolsticeTab() {
  const [sunAngle, setSunAngle] = useState<number>(52);

  const solarPhase =
    sunAngle < 45 ? "Morning Raking Light" : sunAngle > 130 ? "Dusk Grazing Angle" : "High Zenith Cast";

  return (
    <div
      className="min-h-screen pb-28 text-[var(--ink)]"
      style={{ backgroundColor: "var(--bg)" }}
    >
      {/* Gallery Monograph Header */}
      <header
        className="border-b px-5 py-5 sm:px-10"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="font-display text-2xl tracking-tight sm:text-3xl">
            SOLSTICE <span className="italic text-[var(--accent)]">Studio</span>
          </span>
          <div className="flex items-center gap-6 text-xs">
            <span className="hidden sm:inline text-[var(--ink-muted)]">
              MILAN // KYOTO EXHIBITION
            </span>
            <a
              href="#solstice-archive"
              className="cursor-pointer border px-4 py-2 uppercase tracking-wider transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]"
              style={{ borderColor: "var(--ink)" }}
            >
              Catalogue
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-10">
        {/* Monograph Hero */}
        <section className="grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <h1 className="font-display text-5xl leading-[0.98] tracking-[-0.02em] sm:text-6xl lg:text-[4.5rem]">
              <span className="sr-only">
                Cast stone shaped by the passage of daylight.
              </span>
              <TextEffect per="word" as="span" preset="fade-in-blur">
                Cast stone shaped by the passage of daylight.
              </TextEffect>
            </h1>
            <p className="mt-6 max-w-md text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
              Architectural furniture and luminous monoliths poured in small
              numbered editions. Every aperture is calibrated to mark solar
              elevation across the room.
            </p>

            {/* Real-Time Directional Sun-Shadow Angle Slider */}
            <div
              className="mt-9 border p-5"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="solstice-sun-slider"
                  className="font-semibold uppercase tracking-wider"
                >
                  Solar Azimuth Angle
                </label>
                <span className="font-bold tabular-nums text-[var(--accent)]">
                  {sunAngle}° — {solarPhase}
                </span>
              </div>
              <input
                id="solstice-sun-slider"
                type="range"
                min={15}
                max={165}
                value={sunAngle}
                onChange={(e) => setSunAngle(Number(e.target.value))}
                className="mt-4 w-full cursor-pointer accent-[var(--accent)]"
              />
              <div className="mt-2 flex justify-between text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
                <span>15° Dawn</span>
                <span>90° Zenith</span>
                <span>165° Dusk</span>
              </div>
            </div>
          </div>

          {/* 3D Shadow Monolith Viewport */}
          <div
            className="relative h-[340px] border sm:h-[430px] lg:col-span-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="pointer-events-none absolute left-4 top-4 z-10 text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
              STUDY_01 // REAL-TIME SHADOW CAST
            </div>
            <SolsticeHeroCanvas sunAngle={sunAngle} />
          </div>
        </section>

        {/* Gallery Exhibition Grid */}
        <section
          id="solstice-archive"
          className="border-t py-14"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl">
              Numbered Exhibition Editions
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              MADE TO ORDER // 10–14 WEEKS LEAD
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {EXHIBITION_PIECES.map((piece) => (
              <article
                key={piece.title}
                className="flex flex-col justify-between border p-6 transition-colors hover:border-[var(--accent)]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--accent)]">
                    <span>{piece.code}</span>
                    <span className="text-[var(--ink-muted)]">{piece.mass}</span>
                  </div>
                  <h3 className="mt-4 font-display text-3xl leading-snug">
                    {piece.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {piece.material}
                  </p>
                </div>

                <div
                  className="mt-8 border-t pt-4 text-[11px] tabular-nums text-[var(--ink)]"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  {piece.dimensions}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
