"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import {
  VerdantHeroCanvas,
  type GrowthStage,
} from "@/components/tabs/tab3/VerdantHeroCanvas";

gsap.registerPlugin(ScrollTrigger);

const STAGES: {
  id: GrowthStage;
  label: string;
  window: string;
  density: string;
  note: string;
}[] = [
  {
    id: "SPORE",
    label: "Spore Inoculation",
    window: "Day 01",
    density: "110 kg/m³",
    note: "Hemp hurd & beechwood sawdust inoculated with Ganoderma strain.",
  },
  {
    id: "HYPHAL_WEB",
    label: "Hyphal Colonization",
    window: "Day 04",
    density: "240 kg/m³",
    note: "Living chitinous filaments bind agricultural lignocellulose in 96h.",
  },
  {
    id: "BIOCOMPOSITE",
    label: "Densified Biocomposite",
    window: "Day 07",
    density: "680 kg/m³",
    note: "Heat-cured structural panel matching Class-B acoustic & fire ratings.",
  },
];

const LIFECYCLE_STEPS = [
  {
    phase: "Phase I — Upcycled Substrate",
    metric: "100% Agricultural Waste",
    texture: "paperGrain" as const,
    body: "Oat hulls, hemp shiv, and timber millings replace virgin petrochemical feedstocks with zero arable land competition.",
  },
  {
    phase: "Phase II — Dark-Room Incubation",
    metric: "24 °C Ambient Growth",
    texture: "dots" as const,
    body: "Mycelium self-assembles at room temperature using metabolic energy alone—cutting kiln emissions by 91%.",
  },
  {
    phase: "Phase III — Thermal Densification",
    metric: "18.4 MPa Flexural",
    texture: "scatteredDots" as const,
    body: "Controlled steam press locks the chitin-glucan matrix into repeatable architectural tiles and packaging shells.",
  },
  {
    phase: "Phase IV — Biological Return",
    metric: "45-Day Soil Compost",
    texture: "noise" as const,
    body: "At end-of-life, shredded panels return nitrogen and organic carbon directly to topsoil with zero microplastic residue.",
  },
] as const;

export function VerdantTab() {
  const [stage, setStage] = useState<GrowthStage>("HYPHAL_WEB");
  const timelineRef = useRef<HTMLDivElement>(null);

  const activeStage = STAGES.find((s) => s.id === stage) ?? STAGES[1];

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !timelineRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".vb-lifecycle-card", {
        y: 24,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, timelineRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      className="min-h-screen pb-28 text-[var(--ink)]"
      style={{ backgroundColor: "var(--bg)" }}
    >
      {/* Botanical Lab Header */}
      <header
        className="border-b px-5 py-5 sm:px-10"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
              aria-hidden="true"
            />
            <span className="font-display text-xl font-bold tracking-tight">
              VERDANT BIO
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="hidden sm:inline text-xs text-[var(--ink-muted)]">
              Strain: GANODERMA-09
            </span>
            <a
              href="#verdant-lifecycle"
              className="cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-ink)",
              }}
            >
              Lifecycle Data
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-10">
        {/* Bio-Modernist Hero */}
        <section className="grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <h1 className="font-display text-4xl font-bold leading-[0.98] tracking-[-0.02em] sm:text-6xl">
              Living materials grown from forest floor waste.
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              We cultivate structural mycelium composites that sequester carbon
              as they grow—replacing EPS foam, synthetic acoustic baffles, and
              resin-bound MDF.
            </p>

            {/* Growth Stage Selector */}
            <div className="mt-8 space-y-3">
              <div className="flex flex-wrap gap-2">
                {STAGES.map((item) => {
                  const active = item.id === stage;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStage(item.id)}
                      className="cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors"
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

              <div
                className="relative overflow-hidden rounded-xl border p-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <TextureOverlay texture="paperGrain" opacity={0.18} />
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--accent)]">
                    {activeStage.window} — {activeStage.density}
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    Net Carbon: -4.2 kg CO₂e/kg
                  </span>
                </div>
                <p className="relative z-10 mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {activeStage.note}
                </p>
              </div>
            </div>
          </div>

          {/* Morphing Cellular 3D Viewport */}
          <div
            className="relative h-[340px] overflow-hidden rounded-3xl border sm:h-[430px] lg:col-span-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <TextureOverlay texture="dots" opacity={0.15} />
            <div className="pointer-events-none absolute left-5 top-4 z-10 text-xs font-medium text-[var(--accent)]">
              Live Cellular Morph // {activeStage.window}
            </div>
            <VerdantHeroCanvas stage={stage} />
          </div>
        </section>

        {/* Scroll-Linked Material Lifecycle Timeline */}
        <section
          id="verdant-lifecycle"
          ref={timelineRef}
          className="border-t py-14"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Closed-Loop Material Lifecycle
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              7-day cultivation to 45-day biodegradation
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {LIFECYCLE_STEPS.map((step) => (
              <article
                key={step.phase}
                className="vb-lifecycle-card relative overflow-hidden rounded-2xl border p-6 sm:p-7"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <TextureOverlay texture={step.texture} opacity={0.16} />
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">
                      {step.phase}
                    </h3>
                    <span className="rounded-full border border-[var(--accent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                      {step.metric}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {step.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
