"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import * as THREE from "three";

interface WebGLCanvasShellProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  cameraPosition?: [number, number, number];
  fov?: number;
  shadows?: boolean;
  className?: string;
  ariaLabel: string;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

function disposeSceneResources(scene: THREE.Scene) {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineSegments || obj instanceof THREE.Line) {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        mat.dispose();
      }
    }
  });
}

export function WebGLCanvasShell({
  children,
  fallback,
  cameraPosition = [0, 0, 5],
  fov = 45,
  shadows = false,
  className = "",
  ariaLabel,
}: WebGLCanvasShellProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [webglReady, setWebglReady] = useState(true);
  const stateRef = useRef<RootState | null>(null);

  useEffect(() => {
    // Check WebGL capability safely on client
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }

    return () => {
      const state = stateRef.current;
      if (state) {
        disposeSceneResources(state.scene);
        state.gl.dispose();
        stateRef.current = null;
      }
    };
  }, []);

  if (prefersReducedMotion || !webglReady) {
    return (
      <div className={className} role="img" aria-label={ariaLabel}>
        {fallback}
      </div>
    );
  }

  return (
    <div className={className} role="img" aria-label={ariaLabel}>
      <Suspense fallback={fallback}>
        <Canvas
          dpr={[1, 2]}
          shadows={shadows}
          camera={{ position: cameraPosition, fov, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          onCreated={(state) => {
            stateRef.current = state;
          }}
        >
          {children}
        </Canvas>
      </Suspense>
    </div>
  );
}
