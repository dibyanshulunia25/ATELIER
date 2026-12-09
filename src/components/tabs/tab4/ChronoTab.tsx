"use client";

import React, { useRef, useState } from "react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import {
  ChronoHeroCanvas,
  type ProofCluster,
} from "@/components/tabs/tab4/ChronoHeroCanvas";

const CLUSTERS: {
  id: ProofCluster;
  label: string;
  tps: string;
  verifyMs: string;
}[] = [
  { id: "STARK_MAINNET", label: "STARK_MAINNET", tps: "14,200 tx/s", verifyMs: "11.4 ms" },
  { id: "MPC_QUORUM", label: "MPC_QUORUM_3OF5", tps: "6,840 tx/s", verifyMs: "18.2 ms" },
  { id: "AUDIT_MIRROR", label: "REGULATORY_MIRROR", tps: "2,100 tx/s", verifyMs: "9.1 ms" },
];

const SETTLEMENT_ROWS = [
  {
    batch: "ZK-948201",
    proof: "FRI-STARK",
    latency: "11.2 ms",
    volume: "$48,200,000",
    status: "VERIFIED",
  },
  {
    batch: "ZK-948200",
    proof: "PLONK-KZG",
    latency: "14.8 ms",
    volume: "$19,750,000",
    status: "VERIFIED",
  },
  {
    batch: "ZK-948199",
    proof: "FRI-STARK",
    latency: "10.9 ms",
    volume: "$112,400,000",
    status: "VERIFIED",
  },
  {
    batch: "ZK-948198",
    proof: "HALO2-IPA",
    latency: "16.1 ms",
    volume: "$8,910,000",
    status: "VERIFIED",
  },
] as const;

export function ChronoTab() {
  const [cluster, setCluster] = useState<ProofCluster>("STARK_MAINNET");
  const activeCluster =
    CLUSTERS.find((c) => c.id === cluster) ?? CLUSTERS[0];

  const diagramRef = useRef<HTMLDivElement>(null);
  const custodianARef = useRef<HTMLDivElement>(null);
  const brokerRef = useRef<HTMLDivElement>(null);
  const opsRef = useRef<HTMLDivElement>(null);
  const proverRef = useRef<HTMLDivElement>(null);
  const ledgerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="min-h-screen pb-28 text-[var(--ink)]"
      style={{ backgroundColor: "var(--bg)" }}
    >
      {/* Quantitative Terminal Header */}
      <header
        className="border-b px-4 py-4 sm:px-8"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex h-5 w-5 items-center justify-center border text-[10px] font-bold"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              ZK
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              CHRONO LEDGER
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="hidden sm:inline text-[var(--ink-muted)]">
              SIMULATED PROOF TELEMETRY
            </span>
            <a
              href="#chrono-ledger"
              className="cursor-pointer border px-4 py-2 font-semibold transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
              style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              Batch Proofs
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Hero Split */}
        <section
          className="grid grid-cols-1 items-center border-b lg:grid-cols-12"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div
            className="py-10 lg:col-span-6 lg:border-r lg:pr-10 lg:py-14"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <h1 className="font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
              Cryptographic solvency for institutional treasury.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
              Prove reserves, collateral ratios, and settlement finality in
              milliseconds without exposing counterparty balances or order-book
              positions.
            </p>

            {/* Cluster Switch */}
            <div className="mt-8 flex flex-wrap gap-2">
              {CLUSTERS.map((item) => {
                const active = item.id === cluster;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCluster(item.id)}
                    className="cursor-pointer border px-3 py-2 text-xs font-semibold transition-colors"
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
              className="mt-8 grid grid-cols-2 gap-4 border-t pt-5"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Throughput
                </div>
                <div className="mt-1 text-xl font-bold tabular-nums text-[var(--accent)]">
                  {activeCluster.tps}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Verifier Latency
                </div>
                <div className="mt-1 text-xl font-bold tabular-nums">
                  {activeCluster.verifyMs}
                </div>
              </div>
            </div>
          </div>

          <div className="relative h-[340px] sm:h-[420px] lg:col-span-6">
            <div className="pointer-events-none absolute left-4 top-4 z-10 text-[10px] uppercase tracking-widest text-[var(--accent)]">
              NODE_TOPOLOGY // {cluster}
            </div>
            <ChronoHeroCanvas cluster={cluster} />
          </div>
        </section>

        {/* Settlement Architecture with @magicui/animated-beam */}
        <section
          className="border-b py-12"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Zero-Knowledge Settlement Pipeline
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              Custody → Recursive Prover → Finality
            </span>
          </div>

          <div
            ref={diagramRef}
            className="relative flex flex-col items-center justify-between gap-8 overflow-hidden border p-6 sm:flex-row sm:p-10"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-hairline)",
            }}
          >
            {/* Left Sources */}
            <div className="relative z-10 flex flex-row gap-3 sm:flex-col sm:gap-4">
              <div
                ref={custodianARef}
                className="border px-3.5 py-2.5 text-center text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                Custodian Vault
              </div>
              <div
                ref={brokerRef}
                className="border px-3.5 py-2.5 text-center text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                Prime Desk
              </div>
              <div
                ref={opsRef}
                className="border px-3.5 py-2.5 text-center text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                Treasury Ops
              </div>
            </div>

            {/* Center Prover */}
            <div
              ref={proverRef}
              className="relative z-10 border px-6 py-4 text-center"
              style={{
                backgroundColor: "var(--bg)",
                borderColor: "var(--accent)",
              }}
            >
              <div className="text-xs font-bold text-[var(--accent)]">
                ZK-STARK PROVER
              </div>
              <div className="mt-1 text-[10px] text-[var(--ink-muted)]">
                256-bit Soundness
              </div>
            </div>

            {/* Right Finality */}
            <div
              ref={ledgerRef}
              className="relative z-10 border px-5 py-4 text-center"
              style={{
                backgroundColor: "var(--bg)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="text-xs font-bold">L1 Settlement</div>
              <div className="mt-1 text-[10px] text-[var(--accent)]">
                Finalized Root
              </div>
            </div>

            <AnimatedBeam
              containerRef={diagramRef}
              fromRef={custodianARef}
              toRef={proverRef}
              curvature={-25}
              pathColor="#1e293b"
              gradientStartColor="#38BDF8"
              gradientStopColor="#0284C7"
            />
            <AnimatedBeam
              containerRef={diagramRef}
              fromRef={brokerRef}
              toRef={proverRef}
              pathColor="#1e293b"
              gradientStartColor="#38BDF8"
              gradientStopColor="#0284C7"
            />
            <AnimatedBeam
              containerRef={diagramRef}
              fromRef={opsRef}
              toRef={proverRef}
              curvature={25}
              pathColor="#1e293b"
              gradientStartColor="#38BDF8"
              gradientStopColor="#0284C7"
            />
            <AnimatedBeam
              containerRef={diagramRef}
              fromRef={proverRef}
              toRef={ledgerRef}
              pathColor="#1e293b"
              gradientStartColor="#38BDF8"
              gradientStopColor="#0284C7"
            />
          </div>
        </section>

        {/* 1px Hairline Quantitative Batch Table */}
        <section id="chrono-ledger" className="py-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold">
              Recent Attested Settlement Batches
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              ILLUSTRATIVE INSTITUTIONAL FEED
            </span>
          </div>

          <div
            className="overflow-x-auto border"
            style={{ borderColor: "var(--border-hairline)" }}
          >
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[10px] uppercase tracking-wider text-[var(--ink-muted)]"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <th className="px-4 py-3 font-semibold">Batch ID</th>
                  <th className="px-4 py-3 font-semibold">Proof System</th>
                  <th className="px-4 py-3 font-semibold">Verify Time</th>
                  <th className="px-4 py-3 font-semibold">Attested Volume</th>
                  <th className="px-4 py-3 font-semibold text-right">State</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border-hairline)" }}>
                {SETTLEMENT_ROWS.map((row) => (
                  <tr
                    key={row.batch}
                    className="transition-colors hover:bg-[var(--surface)]"
                    style={{ borderColor: "var(--border-hairline)" }}
                  >
                    <td className="px-4 py-3.5 font-semibold">{row.batch}</td>
                    <td className="px-4 py-3.5 text-[var(--ink-muted)]">
                      {row.proof}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">{row.latency}</td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                      {row.volume}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[var(--accent)]">
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
