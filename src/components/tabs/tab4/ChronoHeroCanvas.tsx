"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasShell } from "@/components/shell/WebGLCanvasShell";

export type ProofCluster = "STARK_MAINNET" | "MPC_QUORUM" | "AUDIT_MIRROR";

interface ChronoSceneProps {
  cluster: ProofCluster;
}

function CryptographicNodeGlobe({ cluster }: ChronoSceneProps) {
  const globeRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const spinRate =
    cluster === "STARK_MAINNET" ? 0.35 : cluster === "MPC_QUORUM" ? 0.55 : 0.2;

  const nodePositions = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(1.42, 2);
    const arr = new Float32Array(ico.attributes.position.array);
    ico.dispose();
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (globeRef.current) {
      globeRef.current.rotation.y += dt * spinRate;
      globeRef.current.rotation.x = THREE.MathUtils.lerp(
        globeRef.current.rotation.x,
        state.pointer.y * 0.28,
        dt * 3.5
      );
      globeRef.current.rotation.z = THREE.MathUtils.lerp(
        globeRef.current.rotation.z,
        -state.pointer.x * 0.18,
        dt * 3.5
      );
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.4;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.3;
    }
  });

  return (
    <group>
      <group ref={globeRef}>
        {/* Inner Vault Core */}
        <mesh>
          <icosahedronGeometry args={[1.38, 2]} />
          <meshBasicMaterial
            color="#38BDF8"
            wireframe
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Outer Lattice Nodes */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[nodePositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial color="#F8FAFC" size={0.05} sizeAttenuation />
        </points>
      </group>

      {/* Orbital Verification Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.25, 0]}>
        <torusGeometry args={[1.85, 0.012, 12, 96]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.5} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 3.5, -0.3, 0]}>
        <torusGeometry args={[2.05, 0.01, 12, 96]} />
        <meshBasicMaterial color="#F8FAFC" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

function StaticGlobeFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
      <svg
        viewBox="0 0 200 200"
        className="h-44 w-44"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="68" stroke="#38BDF8" strokeOpacity="0.6" />
        <ellipse
          cx="100"
          cy="100"
          rx="68"
          ry="28"
          stroke="#38BDF8"
          strokeOpacity="0.4"
        />
        <ellipse
          cx="100"
          cy="100"
          rx="28"
          ry="68"
          stroke="#F8FAFC"
          strokeOpacity="0.3"
        />
      </svg>
      <span className="mt-3 text-xs uppercase tracking-widest text-[var(--ink-muted)]">
        ZK Quorum Lattice // Static Snapshot
      </span>
    </div>
  );
}

export function ChronoHeroCanvas({ cluster }: ChronoSceneProps) {
  return (
    <WebGLCanvasShell
      cameraPosition={[0, 0, 5.1]}
      fov={42}
      ariaLabel="Interactive 3D zero-knowledge cryptographic node globe"
      fallback={<StaticGlobeFallback />}
      className="h-full w-full"
    >
      <ambientLight intensity={0.8} />
      <CryptographicNodeGlobe cluster={cluster} />
    </WebGLCanvasShell>
  );
}
