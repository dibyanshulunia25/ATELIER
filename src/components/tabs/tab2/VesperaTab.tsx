"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FlutedGlass } from "@/components/ui/fluted-glass";
import { ShiftCard } from "@/components/ui/shift-card";
import { VesperaHeroCanvas } from "@/components/tabs/tab2/VesperaHeroCanvas";

type FrequencyBand = "SUB" | "MID" | "AIR";

const BANDS: { id: FrequencyBand; label: string; range: string; note: string }[] = [
  { id: "SUB", label: "Sub-Bass", range: "6 Hz – 80 Hz", note: "Zero roll-off planar excursion" },
  { id: "MID", label: "Reference Mid", range: "80 Hz – 4.2 kHz", note: "Phase-coherent vocal intimacy" },
  { id: "AIR", label: "Harmonic Air", range: "4.2 kHz – 52 kHz", note: "0.9 µm vapor-deposited trace" },
];

const ACOUSTIC_PLATE_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'>
      <defs>
        <radialGradient id='g' cx='50%' cy='50%' r='60%'>
          <stop offset='0%' stop-color='#D4AF37' stop-opacity='0.95'/>
          <stop offset='45%' stop-color='#6E5518' stop-opacity='0.65'/>
          <stop offset='100%' stop-color='#0B0A09' stop-opacity='1'/>
        </radialGradient>
      </defs>
      <rect width='800' height='600' fill='#0B0A09'/>
      <circle cx='400' cy='300' r='260' fill='url(#g)'/>
      <circle cx='400' cy='300' r='190' fill='none' stroke='#F7F2E9' stroke-opacity='0.28' stroke-width='2'/>
      <circle cx='400' cy='300' r='120' fill='none' stroke='#D4AF37' stroke-opacity='0.6' stroke-width='2'/>
    </svg>`
  );

const DRIVER_SPECS = [
  {
    title: "0.9 µm Tensioned Diaphragm",
    metric: "106 mm Planar",
    summary:
      "Etched pure-silver serpentine traces suspended between dual symmetrical N52 magnet arrays.",
    detail:
      "Total harmonic distortion remains below 0.04% at 100 dB SPL across the entire audible spectrum.",
  },
  {
    title: "CNC-Milled Smoked Walnut",
    metric: "Open-Baffle",
    summary:
      "Kiln-cured European walnut cups hand-finished with natural tung oil for zero cavity resonance.",
    detail:
      "Acoustic impedance-matched stainless grille eliminates rear-wave reflections at high frequencies.",
  },
  {
    title: "Bespoke Lambskin Architecture",
    metric: "390 g Balanced",
    summary:
      "Fenestrated acoustic lambskin pads contoured around a spring-steel and titanium yoke.",
    detail:
      "Uniform clamping force distributes weight across the cranial arc for multi-hour mastering sessions.",
  },
] as const;

export function VesperaTab() {
  const [band, setBand] = useState<FrequencyBand>("MID");
  const activeBand = BANDS.find((b) => b.id === band) ?? BANDS[1];

  return (
    <div
      className="min-h-screen pb-28 text-[var(--ink)]"
      style={{ backgroundColor: "var(--bg)" }}
    >
      {/* Editorial Header */}
      <header
        className="border-b px-5 py-5 sm:px-10"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="font-display text-2xl tracking-wide sm:text-3xl">
            Vespera <span className="italic text-[var(--accent)]">Acoustics</span>
          </span>
          <div className="flex items-center gap-6">
            <span className="hidden sm:inline text-xs tracking-[0.18em] uppercase text-[var(--ink-muted)]">
              Nocturne Reference MK II
            </span>
            <a
              href="#vespera-craft"
              className="cursor-pointer rounded-full border px-5 py-2 text-xs font-medium tracking-wider uppercase transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              Audition
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-10">
        {/* Editorial Hero */}
        <section className="grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <h1 className="font-display text-5xl leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[4.75rem]">
              Silence, sculpted in{" "}
              <span className="italic text-[var(--accent)]">planar</span> gold.
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              Hand-tensioned in Vienna. Each 106 mm planar-magnetic transducer
              moves air as a single pistonic wavefront—revealing room decay,
              bow rosin, and breath without coloration.
            </p>

            {/* Interactive Soundstage Frequency Band */}
            <div className="mt-9">
              <div className="flex flex-wrap gap-2">
                {BANDS.map((item) => {
                  const active = item.id === band;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBand(item.id)}
                      className="cursor-pointer rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors"
                      style={{
                        borderColor: active
                          ? "var(--accent)"
                          : "var(--border-hairline)",
                        backgroundColor: active
                          ? "var(--accent)"
                          : "var(--surface)",
                        color: active ? "var(--accent-ink)" : "var(--ink)",
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-[var(--ink-muted)]">
                <span className="font-semibold text-[var(--accent)]">
                  {activeBand.range}
                </span>{" "}
                — {activeBand.note}
              </p>
            </div>
          </motion.div>

          {/* Reactive 3D Acoustic Wave Stage */}
          <div
            className="relative h-[340px] overflow-hidden rounded-2xl border sm:h-[420px] lg:col-span-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="pointer-events-none absolute left-4 top-4 z-10 text-[11px] tracking-[0.16em] uppercase text-[var(--ink-muted)]">
              Move cursor to excite wavefront
            </div>
            <VesperaHeroCanvas frequencyBand={band} />
          </div>
        </section>

        {/* Editorial Split-Screen Storytelling with @cult-ui/fluted-glass */}
        <section
          className="grid grid-cols-1 items-center gap-10 border-t py-14 lg:grid-cols-12"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            className="relative h-[280px] overflow-hidden rounded-2xl border sm:h-[340px] lg:col-span-5"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <FlutedGlass
              image={ACOUSTIC_PLATE_SVG}
              size={0.45}
              distortion={0.45}
              shadows={0.3}
              highlights={0.18}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 flex items-end p-5">
              <span
                className="rounded-full border px-3 py-1 text-[11px] tracking-wider uppercase backdrop-blur-md"
                style={{
                  borderColor: "rgba(212, 175, 55, 0.45)",
                  backgroundColor: "rgba(11, 10, 9, 0.7)",
                  color: "var(--ink)",
                }}
              >
                Optical Fluted Acoustic Baffle
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-6">
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">
              An open-back chamber that disappears around the listener.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              Conventional dynamic cones flex and break up at transient peaks.
              Vespera’s ultra-low-mass film is driven uniformly across its entire
              surface area, preserving micro-dynamic speed even at whisper
              listening levels.
            </p>
            <div
              className="mt-8 grid grid-cols-3 gap-4 border-t pt-6"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div>
                <div className="font-display text-2xl text-[var(--accent)] sm:text-3xl">
                  32 Ω
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  Pure Resistive Load
                </div>
              </div>
              <div>
                <div className="font-display text-2xl text-[var(--accent)] sm:text-3xl">
                  98 dB
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  Sensitivity / 1 mW
                </div>
              </div>
              <div>
                <div className="font-display text-2xl text-[var(--accent)] sm:text-3xl">
                  0.04%
                </div>
                <div className="mt-1 text-xs text-[var(--ink-muted)]">
                  THD @ 1 kHz
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tactile Product Cards using @cult-ui/shift-card */}
        <section
          id="vespera-craft"
          className="border-t py-14"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl">
              Tactile Transducer Architecture
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Hover or tap cards to inspect acoustic layer
            </span>
          </div>

          <div className="grid grid-cols-1 justify-items-center gap-6 md:grid-cols-3">
            {DRIVER_SPECS.map((spec) => (
              <ShiftCard
                key={spec.title}
                className="w-full max-w-[340px] border bg-[var(--surface)] text-[var(--ink)] shadow-none dark:shadow-none"
                style={{ borderColor: "var(--border-hairline)" }}
                topContent={
                  <div className="flex w-full items-center justify-between px-2 pt-2 text-xs">
                    <span className="font-semibold text-[var(--accent)]">
                      {spec.metric}
                    </span>
                    <span className="text-[var(--ink-muted)]">VESPERA</span>
                  </div>
                }
                middleContent={
                  <div className="px-2 py-4">
                    <h3 className="font-display text-2xl leading-snug">
                      {spec.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {spec.summary}
                    </p>
                  </div>
                }
                bottomContent={
                  <div className="px-2 pb-2 text-xs leading-relaxed text-[var(--ink)]">
                    {spec.detail}
                  </div>
                }
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
