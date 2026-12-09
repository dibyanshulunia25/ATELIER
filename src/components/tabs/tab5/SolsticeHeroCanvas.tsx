"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasShell } from "@/components/shell/WebGLCanvasShell";

interface SolsticeSceneProps {
  sunAngle: number; // 15 to 165 degrees
}

function MonolithAssembly({ sunAngle }: SolsticeSceneProps) {
  const monolithRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.DirectionalLight>(null);

  const rad = (sunAngle * Math.PI) / 180;
  const lightX = Math.cos(rad) * 6.5;
  const lightY = Math.max(1.5, Math.sin(rad) * 6.5);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (monolithRef.current) {
      monolithRef.current.rotation.y += dt * 0.18;
      monolithRef.current.rotation.x = THREE.MathUtils.lerp(
        monolithRef.current.rotation.x,
        state.pointer.y * 0.08,
        dt * 3
      );
    }
    if (lightRef.current) {
      lightRef.current.position.x = THREE.MathUtils.lerp(
        lightRef.current.position.x,
        lightX,
        dt * 6
      );
      lightRef.current.position.y = THREE.MathUtils.lerp(
        lightRef.current.position.y,
        lightY,
        dt * 6
      );
    }
  });

  return (
    <group>
      <ambientLight intensity={0.45} color="#EAE5DC" />
      <directionalLight
        ref={lightRef}
        position={[lightX, lightY, 3.2]}
        intensity={2.4}
        color="#FFF7ED"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={18}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
      />

      {/* Rotating Brutalist Concrete Monolith */}
      <group ref={monolithRef} position={[0, 0.25, 0]}>
        {/* Left Slab */}
        <mesh position={[-0.42, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 2.2, 0.9]} />
          <meshStandardMaterial color="#C8C0B4" roughness={0.88} metalness={0.04} />
        </mesh>

        {/* Right Slab */}
        <mesh position={[0.42, -0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 1.9, 0.9]} />
          <meshStandardMaterial color="#BDB4A6" roughness={0.9} metalness={0.04} />
        </mesh>

        {/* Cantilever Lintel */}
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.32, 0.95]} />
          <meshStandardMaterial color="#D6CFC3" roughness={0.85} metalness={0.05} />
        </mesh>

        {/* Terracotta Light Core inside Slit */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.12, 1.65, 0.4]} />
          <meshStandardMaterial
            color="#C2410C"
            emissive="#C2410C"
            emissiveIntensity={1.1}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Travertine Ground Plane receiving real-time shadow */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.1, 0]}
        receiveShadow
      >
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#DFD8CC" roughness={0.95} metalness={0} />
      </mesh>
    </group>
  );
}

function StaticMonolithFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
      <svg
        viewBox="0 0 200 200"
        className="h-44 w-44"
        fill="none"
        aria-hidden="true"
      >
        <rect x="46" y="42" width="108" height="20" fill="#1C1917" />
        <rect x="56" y="64" width="38" height="92" fill="#BDB4A6" stroke="#1C1917" />
        <rect x="106" y="64" width="38" height="92" fill="#BDB4A6" stroke="#1C1917" />
        <rect x="96" y="68" width="8" height="84" fill="#C2410C" />
      </svg>
      <span className="mt-3 text-xs uppercase tracking-widest text-[var(--ink-muted)]">
        Monolith Study // Static Plate
      </span>
    </div>
  );
}

export function SolsticeHeroCanvas({ sunAngle }: SolsticeSceneProps) {
  return (
    <WebGLCanvasShell
      cameraPosition={[0, 1.15, 5.1]}
      fov={40}
      shadows
      ariaLabel="Interactive 3D architectural concrete monolith with directional sun shadow"
      fallback={<StaticMonolithFallback />}
      className="h-full w-full"
    >
      <MonolithAssembly sunAngle={sunAngle} />
    </WebGLCanvasShell>
  );
}
