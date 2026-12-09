"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasShell } from "@/components/shell/WebGLCanvasShell";

export type FlightMode = "HOVER" | "TERRAIN_FOLLOW" | "SWARM_SYNC";

interface SceneProps {
  mode: FlightMode;
}

function LidarGyroAssembly({ mode }: SceneProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const terrainRef = useRef<THREE.Mesh>(null);

  const speedMultiplier =
    mode === "SWARM_SYNC" ? 1.85 : mode === "TERRAIN_FOLLOW" ? 1.25 : 0.7;

  // Procedural wireframe terrain geometry
  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(8.5, 8.5, 28, 28);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const ridge =
        Math.sin(x * 0.85) * Math.cos(z * 0.85) * 0.45 +
        Math.sin((x + z) * 1.4) * 0.18;
      pos.setY(i, ridge - 1.55);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // LiDAR scan point cloud above terrain
  const pointPositions = useMemo(() => {
    const count = 240;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 8;
      const radius = 0.6 + (i / count) * 2.8;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y =
        Math.sin(x * 0.85) * Math.cos(z * 0.85) * 0.45 +
        Math.sin((x + z) * 1.4) * 0.18 -
        1.5;
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      const targetRotX = state.pointer.y * 0.25;
      const targetRotY = state.pointer.x * 0.35;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        dt * 4
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        dt * 4
      );
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += dt * 0.45 * speedMultiplier;
      outerRingRef.current.rotation.x = Math.sin(t * 0.6) * 0.25;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.x += dt * 0.65 * speedMultiplier;
      midRingRef.current.rotation.z += dt * 0.3 * speedMultiplier;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= dt * 0.9 * speedMultiplier;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 1.2 * speedMultiplier;
      coreRef.current.position.y = 0.35 + Math.sin(t * 2.0) * 0.08;
    }
    if (terrainRef.current) {
      terrainRef.current.rotation.y += dt * 0.06 * speedMultiplier;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Multi-axis Gyroscope Assembly */}
      <group position={[0, 0.35, 0]}>
        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.45, 0.022, 12, 64]} />
          <meshStandardMaterial color="#111111" roughness={0.35} metalness={0.7} />
        </mesh>

        <mesh ref={midRingRef}>
          <torusGeometry args={[1.12, 0.02, 12, 56]} />
          <meshStandardMaterial color="#333333" roughness={0.4} metalness={0.6} />
        </mesh>

        <mesh ref={innerRingRef}>
          <torusGeometry args={[0.78, 0.018, 12, 48]} />
          <meshStandardMaterial color="#FF4500" roughness={0.3} metalness={0.4} />
        </mesh>

        <mesh ref={coreRef} position={[0, 0, 0]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial
            color="#FF4500"
            emissive="#FF4500"
            emissiveIntensity={0.45}
            wireframe
          />
        </mesh>
      </group>

      {/* Wireframe LiDAR Terrain */}
      <mesh ref={terrainRef} geometry={terrainGeo}>
        <meshBasicMaterial color="#111111" wireframe transparent opacity={0.28} />
      </mesh>

      {/* LiDAR Return Points */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[pointPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial color="#FF4500" size={0.045} sizeAttenuation />
      </points>
    </group>
  );
}

function StaticLidarFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
      <svg
        viewBox="0 0 200 200"
        className="h-44 w-44"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="78" stroke="#111111" strokeWidth="1.5" />
        <ellipse
          cx="100"
          cy="100"
          rx="58"
          ry="28"
          stroke="#111111"
          strokeWidth="1.5"
          transform="rotate(-24 100 100)"
        />
        <ellipse
          cx="100"
          cy="100"
          rx="42"
          ry="42"
          stroke="#FF4500"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <polygon
          points="100,72 122,100 100,128 78,100"
          stroke="#FF4500"
          strokeWidth="2"
        />
      </svg>
      <span className="mt-3 text-[11px] uppercase tracking-widest text-[var(--ink-muted)]">
        KX-GYRO // STATIC SNAPSHOT
      </span>
    </div>
  );
}

export function KinetixHeroCanvas({ mode }: SceneProps) {
  return (
    <WebGLCanvasShell
      cameraPosition={[0, 1.3, 4.9]}
      fov={42}
      ariaLabel="Interactive 3D LiDAR gyroscope and wireframe terrain telemetry scene"
      fallback={<StaticLidarFallback />}
      className="h-full w-full"
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} />
      <LidarGyroAssembly mode={mode} />
    </WebGLCanvasShell>
  );
}
