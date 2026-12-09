"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TextEffect } from "@/components/ui/text-effect";
import { IglooSpatialScene } from "@/components/tabs/tab6/IglooSpatialScene";

interface SpatialWaypoint {
  id: number;
  sector: string;
  zLabel: string;
  progress: number;
  code: string;
  headline: string;
  subline: string;
  dossier: {
    architecture: string;
    material: string;
    telemetry: string;
    summary: string;
  };
}

const WAYPOINTS: readonly SpatialWaypoint[] = [
  {
    id: 0,
    sector: "01",
    zLabel: "Z: 00.00m",
    progress: 0.0,
    code: "SECTOR_01 // CRYO_HABITAT",
    headline: "Acoustic silence carved into sub-zero stone.",
    subline: "Autonomous polar research shelter & thermal shell.",
    dossier: {
      architecture: "Sintered Ice-Block Dome (6 Courses)",
      material: "Clearcoat Glacial Ice + Core Beacon",
      telemetry: "TEMP -24.6 °C // LAT 71.29° N",
      summary:
        "Primary origin beacon at Z = 0.00m. Interlocking faceted blocks shield a high-luminance core that intensifies as blocks levitate.",
    },
  },
  {
    id: 1,
    sector: "02",
    zLabel: "Z: -18.00m",
    progress: 0.25,
    code: "SECTOR_02 // PRISM_ARCHIVE",
    headline: "Holographic memory suspended in glacial glass.",
    subline: "10,000-year optical quartz data crystallization.",
    dossier: {
      architecture: "Refractive Octahedral Quartz Shard",
      material: "Fused Silica Transmission (IOR 1.45)",
      telemetry: "TEMP -28.4 °C // 5D_OPTICAL",
      summary:
        "Femtosecond laser-engraved crystal matrix preserving high-density cultural and scientific archives without active power.",
    },
  },
  {
    id: 2,
    sector: "03",
    zLabel: "Z: -36.00m",
    progress: 0.5,
    code: "SECTOR_03 // AURORA_RELAY",
    headline: "Orbital photonic rings above the polar night.",
    subline: "Sub-millisecond optical mesh across Arctic latitudes.",
    dossier: {
      architecture: "Dual-Ring Cryogenic Resonator",
      material: "Specular Alloy + Cyan Photonic Rim",
      telemetry: "1.2 TBPS // POLAR_MESH",
      summary:
        "Superconducting optical relay rings synchronizing atmospheric sensors across remote high-latitude outposts.",
    },
  },
  {
    id: 3,
    sector: "04",
    zLabel: "Z: -18.00m",
    progress: 0.75,
    code: "SECTOR_04 // ZERO_CHAMBER",
    headline: "Suspended particle physics at the edge of stillness.",
    subline: "Laser-cooled matter clouds in volumetric equilibrium.",
    dossier: {
      architecture: "Icosahedral Point-Cloud Trap",
      material: "Volumetric Halo + Concentric Floor Ring",
      telemetry: "DPR [1, 2] // FOGEXP2 0.068",
      summary:
        "Magneto-optical trap chamber visualizing quantum-cooled particle ensembles in real-time WebGL space.",
    },
  },
] as const;

export function IglooSpatialTab() {
  const stageRef = useRef<HTMLDivElement>(null);
  const targetProgressRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [activeSector, setActiveSector] = useState<number>(0);
  const [zDepth, setZDepth] = useState<number>(5.6);
  const [velocity, setVelocity] = useState<number>(0);
  const [progressUi, setProgressUi] = useState<number>(0);
  const [inspectedId, setInspectedId] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(false);

  const updateTargetProgress = useCallback((next: number) => {
    // Unbounded bidirectional infinite scroll (both scroll up < 0 and scroll down > 1)
    targetProgressRef.current = next;
    const wrapped = ((next % 1) + 1) % 1;
    setProgressUi(wrapped);
  }, []);

  // Isolated virtual scroll (wheel + touch + keyboard) with clean unmount
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY * 0.00045;
      updateTargetProgress(targetProgressRef.current + delta);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      e.preventDefault();
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      const dy = touchStartYRef.current - currentY;
      touchStartYRef.current = currentY;
      updateTargetProgress(targetProgressRef.current + dy * 0.0014);
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        updateTargetProgress(targetProgressRef.current + 0.08);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        updateTargetProgress(targetProgressRef.current - 0.08);
      } else if (e.key === "Escape") {
        setInspectedId(null);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.cursor = "auto";
    };
  }, [updateTargetProgress]);

  // Clean up Web Audio on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const toggleAmbientSound = () => {
    if (soundOn) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      setSoundOn(false);
      return;
    }

    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 65.41; // Low C2 glacial drone
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      setSoundOn(true);
    } catch {
      setSoundOn(false);
    }
  };

  const handleTelemetryUpdate = useCallback(
    (z: number, vel: number, sector: number) => {
      setZDepth(z);
      setVelocity(vel);
      setActiveSector(sector);
    },
    []
  );

  const handleSelectMonolith = useCallback(
    (id: number) => {
      setInspectedId(id);
      const wp = WAYPOINTS[id];
      if (wp) {
        // Jump to nearest equivalent loop position for smooth bidirectional travel
        const currentLoop = Math.floor(targetProgressRef.current);
        updateTargetProgress(currentLoop + wp.progress);
      }
    },
    [updateTargetProgress]
  );

  const currentWaypoint = WAYPOINTS[activeSector] ?? WAYPOINTS[0];
  const inspectedWaypoint =
    inspectedId !== null ? WAYPOINTS[inspectedId] ?? null : null;

  return (
    <div
      ref={stageRef}
      className="relative h-screen w-screen overflow-hidden select-none bg-[#090C10] text-[#E6EEF8]"
    >
      {/* Full-Viewport 3D Spatial Canvas */}
      <div className="absolute inset-0 z-0">
        <IglooSpatialScene
          targetProgressRef={targetProgressRef}
          inspectedId={inspectedId}
          onSelectMonolith={handleSelectMonolith}
          onTelemetryUpdate={handleTelemetryUpdate}
        />
      </div>

      {/* 1px Hairline Corner Crosshairs */}
      <span className="pointer-events-none absolute left-4 top-4 z-20 text-xs text-[#38BDF8]">
        +
      </span>
      <span className="pointer-events-none absolute right-4 top-4 z-20 text-xs text-[#38BDF8]">
        +
      </span>
      <span className="pointer-events-none absolute bottom-4 left-4 z-20 text-xs text-[#38BDF8]">
        +
      </span>
      <span className="pointer-events-none absolute bottom-4 right-4 z-20 text-xs text-[#38BDF8]">
        +
      </span>

      {/* Top-Left Telemetry Frame */}
      <header className="pointer-events-none absolute left-6 top-6 z-20 sm:left-10 sm:top-8">
        <h1 className="font-display text-lg font-bold tracking-[-0.02em] text-[#E6EEF8] sm:text-xl">
          KRYO {"//"} LABS
        </h1>
        <div className="mt-1.5 flex items-center gap-4 text-[10px] uppercase tracking-[0.18em] text-[#8FA3B8] sm:text-[11px]">
          <span className="tabular-nums">
            Z: {zDepth >= 0 ? `+${zDepth.toFixed(2)}` : zDepth.toFixed(2)}m
          </span>
          <span className="hidden sm:inline tabular-nums">
            VEL: {velocity.toFixed(2)} m/s
          </span>
        </div>
      </header>

      {/* Top-Right Sector & Audio Toggle */}
      <div className="absolute right-6 top-6 z-20 flex flex-col items-end gap-2 sm:right-10 sm:top-8">
        <div className="pointer-events-none text-[10px] uppercase tracking-[0.18em] text-[#E6EEF8] sm:text-[11px]">
          SECTOR [ {currentWaypoint.sector} / 04 ]
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSelectMonolith(activeSector)}
            className="cursor-pointer border border-white/15 bg-[#090C10]/50 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#38BDF8] backdrop-blur-md transition-colors hover:border-[#38BDF8]"
          >
            [ Inspect ]
          </button>
          <button
            type="button"
            onClick={toggleAmbientSound}
            className="cursor-pointer border border-white/15 bg-[#090C10]/50 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#8FA3B8] backdrop-blur-md transition-colors hover:text-[#E6EEF8]"
          >
            Sound: {soundOn ? "On" : "Off"}
          </button>
        </div>
      </div>

      {/* Waypoint-Synced Floating Typography (Zero Opaque Boxes) */}
      <div className="pointer-events-none absolute inset-x-6 bottom-40 z-10 max-w-xl sm:bottom-auto sm:left-10 sm:top-1/2 sm:-translate-y-1/2">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentWaypoint.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#38BDF8] sm:text-[11px]">
              [ {currentWaypoint.code} ]
            </div>
            <h2 className="mt-2.5 font-display text-2xl font-bold leading-[1.06] tracking-[-0.03em] text-[#E6EEF8] sm:text-4xl lg:text-5xl">
              <span className="sr-only">{currentWaypoint.headline}</span>
              <TextEffect per="word" as="span" preset="fade-in-blur">
                {currentWaypoint.headline}
              </TextEffect>
            </h2>
            <p className="mt-2.5 text-[11px] uppercase tracking-[0.14em] text-[#8FA3B8] sm:text-xs">
              {currentWaypoint.subline}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom-Left Interactive Z-Depth Scrubber Bar */}
      <div className="absolute bottom-20 left-6 z-20 flex flex-col gap-2 sm:bottom-20 sm:left-10">
        <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#8FA3B8]">
          <span>Scroll / Drag to Dolly</span>
          <span className="tabular-nums text-[#E6EEF8]">
            {Math.round(progressUi * 100)}%
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            aria-label="Z-Depth Camera Scrubber"
            type="range"
            min={0}
            max={100}
            value={Math.round(progressUi * 100)}
            onChange={(e) => {
              const currentLoop = Math.floor(targetProgressRef.current);
              updateTargetProgress(currentLoop + Number(e.target.value) / 100);
            }}
            className="h-1 w-40 cursor-pointer accent-[#38BDF8] sm:w-52"
          />
          <div className="flex items-center gap-1">
            {WAYPOINTS.map((wp) => (
              <button
                key={wp.id}
                type="button"
                aria-label={`Jump to Sector ${wp.sector}`}
                onClick={() => {
                  const currentLoop = Math.floor(targetProgressRef.current);
                  updateTargetProgress(currentLoop + wp.progress);
                }}
                className="cursor-pointer border px-1.5 py-0.5 text-[9px] tabular-nums transition-colors"
                style={{
                  borderColor:
                    wp.id === activeSector
                      ? "#38BDF8"
                      : "rgba(230, 238, 248, 0.15)",
                  color: wp.id === activeSector ? "#38BDF8" : "#8FA3B8",
                }}
              >
                {wp.sector}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Inspection Mode: Translucent Frosted-Glass Dossier Drawer */}
      <AnimatePresence>
        {inspectedWaypoint && (
          <motion.aside
            aria-label="Monolith Technical Dossier"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 28 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-20 right-4 top-20 z-30 flex w-[calc(100vw-2rem)] max-w-sm flex-col justify-between border border-white/15 bg-[#090C10]/65 p-6 backdrop-blur-md sm:bottom-8 sm:right-8 sm:top-24"
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/15 pb-3 text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#38BDF8]">
                  INSPECTION // SECTOR {inspectedWaypoint.sector}
                </span>
                <button
                  type="button"
                  onClick={() => setInspectedId(null)}
                  className="cursor-pointer text-[#8FA3B8] hover:text-[#E6EEF8]"
                >
                  [ ESC ]
                </button>
              </div>

              <h3 className="mt-5 font-display text-2xl font-bold leading-tight text-[#E6EEF8]">
                {inspectedWaypoint.code}
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#8FA3B8]">
                {inspectedWaypoint.dossier.summary}
              </p>

              <dl className="mt-6 space-y-3 border-t border-white/15 pt-4 text-[11px]">
                <div>
                  <dt className="uppercase tracking-[0.14em] text-[#8FA3B8]">
                    Architecture
                  </dt>
                  <dd className="mt-0.5 text-[#E6EEF8]">
                    {inspectedWaypoint.dossier.architecture}
                  </dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.14em] text-[#8FA3B8]">
                    Surface Shader
                  </dt>
                  <dd className="mt-0.5 text-[#E6EEF8]">
                    {inspectedWaypoint.dossier.material}
                  </dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.14em] text-[#8FA3B8]">
                    Telemetry
                  </dt>
                  <dd className="mt-0.5 text-[#38BDF8]">
                    {inspectedWaypoint.dossier.telemetry}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => setInspectedId(null)}
              className="mt-6 w-full cursor-pointer border border-white/20 py-2 text-[10px] uppercase tracking-[0.18em] text-[#E6EEF8] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8]"
            >
              Resume Camera Dolly
            </button>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
