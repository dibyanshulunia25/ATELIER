"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasShell } from "@/components/shell/WebGLCanvasShell";

interface AcousticMeshProps {
  frequencyBand: "SUB" | "MID" | "AIR";
}

function SoundstageWaveMesh({ frequencyBand }: AcousticMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const prevPointer = useRef(new THREE.Vector2(0, 0));
  const velocityRef = useRef(0);

  const freqFactor =
    frequencyBand === "AIR" ? 3.2 : frequencyBand === "MID" ? 2.1 : 1.25;

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(7.2, 7.2, 44, 44);
    geo.rotateX(-Math.PI / 2.6);
    return geo;
  }, []);

  const basePositions = useMemo(() => {
    return new Float32Array(geometry.attributes.position.array);
  }, [geometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const dx = state.pointer.x - prevPointer.current.x;
    const dy = state.pointer.y - prevPointer.current.y;
    const instantVel = Math.min(Math.hypot(dx, dy) * 18, 2.5);
    velocityRef.current = THREE.MathUtils.lerp(
      velocityRef.current,
      instantVel,
      dt * 6
    );
    prevPointer.current.set(state.pointer.x, state.pointer.y);

    if (meshRef.current) {
      const pos = meshRef.current.geometry.attributes.position;
      const amp = 0.22 + velocityRef.current * 0.28;

      for (let i = 0; i < pos.count; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];

        const dist = Math.hypot(
          bx - state.pointer.x * 2.0,
          bz - state.pointer.y * 1.5
        );
        const wave =
          Math.sin(dist * freqFactor - t * 2.4) *
          Math.exp(-dist * 0.28) *
          amp;
        const harmonic =
          Math.cos(bx * 1.4 + t * 1.1) * Math.sin(bz * 1.2 - t * 0.9) * 0.08;

        pos.setY(i, by + wave + harmonic);
      }
      pos.needsUpdate = true;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.22;
      ringRef.current.rotation.x = THREE.MathUtils.lerp(
        ringRef.current.rotation.x,
        0.55 + state.pointer.y * 0.25,
        dt * 3
      );
      ringRef.current.rotation.y = THREE.MathUtils.lerp(
        ringRef.current.rotation.y,
        state.pointer.x * 0.35,
        dt * 3
      );
    }
  });

  return (
    <group position={[0, -0.1, 0]}>
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          color="#D4AF37"
          emissive="#D4AF37"
          emissiveIntensity={0.22}
          wireframe
          transparent
          opacity={0.55}
        />
      </mesh>

      <mesh ref={ringRef} position={[0, 0.75, 0]}>
        <torusGeometry args={[1.35, 0.035, 24, 96]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.88}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
}

function StaticAcousticFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
      <svg
        viewBox="0 0 240 160"
        className="h-40 w-60"
        fill="none"
        aria-hidden="true"
      >
        {[24, 42, 60, 78].map((r, i) => (
          <ellipse
            key={r}
            cx="120"
            cy="80"
            rx={r * 1.3}
            ry={r * 0.55}
            stroke="#D4AF37"
            strokeOpacity={0.85 - i * 0.18}
            strokeWidth="1.25"
          />
        ))}
      </svg>
      <span className="mt-3 text-xs tracking-[0.2em] uppercase text-[var(--ink-muted)]">
        Planar Soundstage // Static Mode
      </span>
    </div>
  );
}

export function VesperaHeroCanvas({ frequencyBand }: AcousticMeshProps) {
  return (
    <WebGLCanvasShell
      cameraPosition={[0, 1.5, 4.8]}
      fov={42}
      ariaLabel="Interactive 3D planar-magnetic acoustic wave mesh"
      fallback={<StaticAcousticFallback />}
      className="h-full w-full"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} color="#F7F2E9" />
      <pointLight position={[-3, 2, 2]} intensity={1.2} color="#D4AF37" />
      <SoundstageWaveMesh frequencyBand={frequencyBand} />
    </WebGLCanvasShell>
  );
}
