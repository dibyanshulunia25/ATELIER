"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import NumberFlow from "@/components/smoothui/number-flow";
import {
  KinetixHeroCanvas,
  type FlightMode,
} from "@/components/tabs/tab1/KinetixHeroCanvas";

const FLIGHT_MODES: {
  id: FlightMode;
  label: string;
  targetAlt: number;
  latencyMs: string;
  pointRate: string;
}[] = [
  {
    id: "HOVER",
    label: "HOVER // LOCK",
    targetAlt: 120,
    latencyMs: "0.8 ms",
    pointRate: "1.8M pts/s",
  },
  {
    id: "TERRAIN_FOLLOW",
    label: "TERRAIN // FOLLOW",
    targetAlt: 48,
    latencyMs: "0.6 ms",
    pointRate: "2.4M pts/s",
  },
  {
    id: "SWARM_SYNC",
    label: "SWARM // SYNC",
    targetAlt: 260,
    latencyMs: "0.4 ms",
    pointRate: "4.1M pts/s",
  },
];

const SPEC_ROWS = [
  { param: "IMU_FUSION_RATE", value: "4,000 Hz", unit: "MEMS + Optical" },
  { param: "GNSS_DENIED_DRIFT", value: "< 0.12%", unit: "Per 1,000 m" },
  { param: "AVIONICS_COMPUTE", value: "128 TOPS", unit: "Dual-Redundant" },
  { param: "INGRESS_PROTECTION", value: "IP67", unit: "Milled 7075-T6" },
  { param: "WIND_REJECTION", value: "42 kt", unit: "6-DOF Vector" },
] as const;

export function KinetixTab() {
  const [flightMode, setFlightMode] = useState<FlightMode>("TERRAIN_FOLLOW");
  const [altitude, setAltitude] = useState<number>(48);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeConfig =
    FLIGHT_MODES.find((m) => m.id === flightMode) ?? FLIGHT_MODES[1];

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".kx-reveal", {
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power3.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleModeChange = (mode: (typeof FLIGHT_MODES)[number]) => {
    setFlightMode(mode.id);
    setAltitude(mode.targetAlt);
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen pb-28 text-[var(--ink)]"
      style={{ backgroundColor: "var(--bg)" }}
    >
      {/* Top Industrial Bar */}
      <header
        className="border-b px-4 py-4 sm:px-8"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-block h-3 w-3"
              style={{ backgroundColor: "var(--accent)" }}
              aria-hidden="true"
            />
            <span className="font-display text-lg font-bold tracking-tight">
              KINETIX LABS
            </span>
            <span className="hidden sm:inline text-xs text-[var(--ink-muted)]">
              {"//"} KX-OS v4.2
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              SIMULATED TELEMETRY STREAM
            </span>
            <a
              href="#kx-specs"
              className="cursor-pointer border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors hover:opacity-90"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-ink)",
                borderColor: "var(--ink)",
              }}
            >
              Spec Sheet
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Asymmetric Hero Grid */}
        <section
          className="grid grid-cols-1 border-b lg:grid-cols-12"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            className="kx-reveal flex flex-col justify-between py-10 lg:col-span-7 lg:border-r lg:pr-10 lg:py-14"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <div>
              <h1 className="font-display text-4xl font-bold leading-[0.96] tracking-[-0.03em] sm:text-6xl lg:text-[4.25rem]">
                Spatial autonomy for unmapped airspace.
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                Deterministic flight control running at 4,000 Hz on edge silicon.
                Zero GNSS dependency, sub-millisecond obstacle avoidance, and
                real-time LiDAR SLAM for subterranean and alpine corridors.
              </p>
            </div>

            {/* Interactive Flight Mode Switch */}
            <div className="mt-10">
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Select Flight Envelope
              </div>
              <div className="flex flex-wrap gap-2">
                {FLIGHT_MODES.map((m) => {
                  const selected = m.id === flightMode;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleModeChange(m)}
                      className="cursor-pointer border px-3.5 py-2 text-xs font-semibold tracking-wider transition-colors"
                      style={{
                        borderColor: "var(--ink)",
                        backgroundColor: selected
                          ? "var(--ink)"
                          : "transparent",
                        color: selected ? "var(--bg)" : "var(--ink)",
                      }}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3D LiDAR Viewport */}
          <div className="kx-reveal relative min-h-[340px] sm:min-h-[420px] lg:col-span-5 lg:min-h-[500px]">
            <div className="pointer-events-none absolute left-3 top-3 z-10 text-[10px] font-semibold uppercase tracking-widest text-[var(--ink-muted)]">
              + LIDAR_GYRO_01
            </div>
            <div className="pointer-events-none absolute right-3 top-3 z-10 text-[10px] font-semibold uppercase tracking-widest text-[var(--accent)]">
              {flightMode}
            </div>
            <div className="pointer-events-none absolute bottom-16 left-3 z-10 text-[10px] text-[var(--ink-muted)] sm:bottom-3">
              RATE: {activeConfig.pointRate}
            </div>
            <div className="pointer-events-none absolute bottom-16 right-3 z-10 text-[10px] text-[var(--ink-muted)] sm:bottom-3">
              LOOP: {activeConfig.latencyMs}
            </div>
            <KinetixHeroCanvas mode={flightMode} />
          </div>
        </section>

        {/* Telemetry Calibration Strip with @smoothui/number-flow */}
        <section
          className="kx-reveal grid grid-cols-1 border-b md:grid-cols-3"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            className="flex flex-col justify-between border-b p-6 md:border-b-0 md:border-r"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Target AGL Ceiling (m)
            </span>
            <div className="mt-4 flex items-center justify-between gap-4">
              <NumberFlow
                value={altitude}
                min={10}
                max={400}
                onChange={setAltitude}
                className="border-none bg-transparent p-0"
                digitClassName="font-display text-4xl font-bold text-[var(--ink)]"
                buttonClassName="border border-[var(--ink)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white rounded-none"
              />
              <span className="text-xs font-semibold text-[var(--accent)]">
                ±0.05m
              </span>
            </div>
          </div>

          <div
            className="flex flex-col justify-between border-b p-6 md:border-b-0 md:border-r"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              LiDAR Point Density
            </span>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display text-4xl font-bold tabular-nums">
                {activeConfig.pointRate}
              </span>
              <span className="text-xs text-[var(--ink-muted)]">905 nm</span>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6">
            <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Control Loop Latency
            </span>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display text-4xl font-bold tabular-nums">
                {activeConfig.latencyMs}
              </span>
              <span className="text-xs text-[var(--accent)]">DETERMINISTIC</span>
            </div>
          </div>
        </section>

        {/* Asymmetric Technical Spec Bento */}
        <section id="kx-specs" className="kx-reveal py-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Airframe &amp; Avionics Architecture
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              REV 2026.04 {"//"} ALL METRICS BENCH-VERIFIED
            </span>
          </div>

          <div
            className="grid grid-cols-1 gap-px border lg:grid-cols-12"
            style={{
              backgroundColor: "var(--border-hairline)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {/* Large Sensor Fusion Block */}
            <div
              className="p-6 sm:p-8 lg:col-span-7"
              style={{ backgroundColor: "var(--surface)" }}
            >
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>MODULE {"//"} VIO-SLAM</span>
                <span style={{ color: "var(--accent)" }}>ACTIVE</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold">
                Zero-GNSS Visual-Inertial Odometry
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
                Global-shutter stereo pairs fuse with solid-state LiDAR returns
                at hardware interrupt level, maintaining centimeter-grade
                localization inside steel-reinforced tunnels and dense canopy.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-3" style={{ borderColor: "var(--border-hairline)" }}>
                <div>
                  <div className="text-[10px] text-[var(--ink-muted)]">
                    SHUTTER SYNC
                  </div>
                  <div className="mt-1 text-base font-bold tabular-nums">
                    12 µs
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--ink-muted)]">
                    FOV COVERAGE
                  </div>
                  <div className="mt-1 text-base font-bold tabular-nums">
                    360° × 90°
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[var(--ink-muted)]">
                    THERMAL FLOOR
                  </div>
                  <div className="mt-1 text-base font-bold tabular-nums">
                    -40 °C
                  </div>
                </div>
              </div>
            </div>

            {/* Spec Table Block */}
            <div
              className="p-6 sm:p-8 lg:col-span-5"
              style={{ backgroundColor: "var(--bg)" }}
            >
              <div className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Hardware Telemetry Matrix
              </div>
              <div className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
                {SPEC_ROWS.map((row) => (
                  <div
                    key={row.param}
                    className="flex items-center justify-between py-3 text-xs"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <span className="font-semibold">{row.param}</span>
                    <div className="text-right">
                      <span className="font-bold tabular-nums">
                        {row.value}
                      </span>
                      <span className="ml-2 text-[10px] text-[var(--ink-muted)]">
                        {row.unit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
