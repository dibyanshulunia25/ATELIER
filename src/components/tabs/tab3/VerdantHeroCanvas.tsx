"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasShell } from "@/components/shell/WebGLCanvasShell";

export type GrowthStage = "SPORE" | "HYPHAL_WEB" | "BIOCOMPOSITE";

interface VerdantSceneProps {
  stage: GrowthStage;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec2 uPointer;
  varying vec3 vNormal;
  varying float vDisplacement;

  // Compact 3D trigonometric-harmonic cellular field
  float cellularNoise(vec3 p, float t) {
    float n = sin(p.x * 2.4 + t) * cos(p.y * 2.4 - t * 0.8) * sin(p.z * 2.4 + t * 0.6);
    n += 0.5 * sin(p.x * 4.8 - t * 1.3) * cos(p.z * 4.5 + t);
    return n;
  }

  void main() {
    float disp = cellularNoise(position + vec3(uPointer.x * 0.4, uPointer.y * 0.4, 0.0), uTime) * uIntensity;
    vec3 displaced = position + normal * disp;
    vNormal = normalize(normalMatrix * normal);
    vDisplacement = disp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uCoreColor;
  uniform vec3 uLimeColor;
  varying vec3 vNormal;
  varying float vDisplacement;

  void main() {
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    float fresnel = pow(1.0 - abs(dot(normalize(vNormal), viewDir)), 2.2);
    float ridge = smoothstep(-0.15, 0.28, vDisplacement);
    vec3 color = mix(uCoreColor, uLimeColor, clamp(fresnel * 0.85 + ridge * 0.45, 0.0, 1.0));
    gl_FragColor = vec4(color, 1.0);
  }
`;

function MyceliumCellularBlob({ stage }: VerdantSceneProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const targetIntensity =
    stage === "HYPHAL_WEB" ? 0.34 : stage === "BIOCOMPOSITE" ? 0.16 : 0.24;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0.24 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uCoreColor: { value: new THREE.Color("#16271E") },
      uLimeColor: { value: new THREE.Color("#A3E635") },
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    uniforms.uTime.value += dt * (stage === "HYPHAL_WEB" ? 1.45 : 0.95);
    uniforms.uIntensity.value = THREE.MathUtils.lerp(
      uniforms.uIntensity.value,
      targetIntensity,
      dt * 4
    );
    uniforms.uPointer.value.lerp(state.pointer, dt * 3);

    if (meshRef.current) {
      meshRef.current.rotation.y += dt * 0.25;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        state.pointer.y * 0.2,
        dt * 3
      );
    }
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.45, 5]} />
      <shaderMaterial
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
      />
    </mesh>
  );
}

function StaticCellularFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
      <svg
        viewBox="0 0 200 200"
        className="h-44 w-44"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M100 26C138 26 172 56 168 98C164 140 132 172 96 168C60 164 28 134 32 94C36 54 62 26 100 26Z"
          stroke="#A3E635"
          strokeWidth="2"
          fill="#16271E"
        />
        <circle cx="88" cy="86" r="18" stroke="#A3E635" strokeOpacity="0.6" />
        <circle cx="118" cy="112" r="24" stroke="#A3E635" strokeOpacity="0.4" />
      </svg>
      <span className="mt-3 text-xs uppercase tracking-widest text-[var(--ink-muted)]">
        Hyphal Matrix // Static Specimen
      </span>
    </div>
  );
}

export function VerdantHeroCanvas({ stage }: VerdantSceneProps) {
  return (
    <WebGLCanvasShell
      cameraPosition={[0, 0, 4.3]}
      fov={42}
      ariaLabel="Interactive 3D organic mycelium cellular shader"
      fallback={<StaticCellularFallback />}
      className="h-full w-full"
    >
      <MyceliumCellularBlob stage={stage} />
    </WebGLCanvasShell>
  );
}
