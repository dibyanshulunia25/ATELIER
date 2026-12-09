"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLCanvasShell } from "@/components/shell/WebGLCanvasShell";

interface IglooMotionSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

interface IceBlockSpec {
  basePosition: THREE.Vector3;
  normal: THREE.Vector3;
  rotation: [number, number, number];
  scale: [number, number, number];
  shade: string;
}

function buildIglooBlocks(): IceBlockSpec[] {
  const blocks: IceBlockSpec[] = [];
  const radius = 1.65;
  const rows = 7;
  const dummy = new THREE.Object3D();
  const shades = ["#9FB3C8", "#B0C4DE", "#CBD5E1", "#8FA3B8"];
  const rowHeight = ((radius * Math.PI * 0.46) / rows) * 1.08;

  for (let r = 0; r < rows; r++) {
    const phi = ((r + 0.45) / rows) * (Math.PI * 0.44);
    const ringRadius = Math.cos(phi) * radius;
    const y = Math.sin(phi) * radius;
    const circumference = 2 * Math.PI * ringRadius;
    const count = Math.max(7, Math.round(circumference / 0.46));
    const stagger = (r % 2) * (Math.PI / count);

    for (let c = 0; c < count; c++) {
      const angle = (c / count) * Math.PI * 2 + stagger;
      const x = Math.sin(angle) * ringRadius;
      const z = Math.cos(angle) * ringRadius;

      // Arched opening on +Z for entrance tunnel
      if (r < 3 && Math.abs(x) < 0.54 && z > 0.65) {
        continue;
      }

      dummy.position.set(x, y, z);
      dummy.lookAt(x * 2, y * 2, z * 2);

      // Slight overlap (> 1.0) eliminates mortar gaps for a solid igloo
      const blockWidth = (circumference / count) * 1.05;
      const blockDepth = 0.28;

      const basePosition = new THREE.Vector3(x, y, z);
      const normal = basePosition.clone().normalize();

      blocks.push({
        basePosition,
        normal,
        rotation: [dummy.rotation.x, dummy.rotation.y, dummy.rotation.z],
        scale: [blockWidth, rowHeight, blockDepth],
        shade: shades[(r + c) % shades.length],
      });
    }
  }

  // Solid keystone cap
  blocks.push({
    basePosition: new THREE.Vector3(0, radius * 0.99, 0),
    normal: new THREE.Vector3(0, 1, 0),
    rotation: [0, 0, 0],
    scale: [0.58, 0.22, 0.58],
    shade: "#E2E8F0",
  });

  // Tightly fitted entrance tunnel arch blocks (3 courses along +Z)
  for (let t = 0; t < 3; t++) {
    const zPos = 1.54 + t * 0.28;
    const archCount = 6;
    for (let a = 0; a < archCount; a++) {
      const archAngle = (a / (archCount - 1)) * Math.PI - Math.PI / 2;
      const ax = Math.sin(archAngle) * 0.54;
      const ay = Math.cos(archAngle) * 0.52 + 0.16;
      const basePosition = new THREE.Vector3(ax, ay, zPos);
      const normal = new THREE.Vector3(
        Math.sin(archAngle),
        Math.cos(archAngle),
        0.15
      ).normalize();

      blocks.push({
        basePosition,
        normal,
        rotation: [0, 0, -archAngle],
        scale: [0.3, 0.22, 0.3],
        shade: shades[(t + a) % shades.length],
      });
    }
  }

  return blocks;
}

function mountainHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  if (dist < 4.6) return 0;

  const t = Math.min(1, (dist - 4.6) / 13.5);
  const ridge1 = Math.abs(Math.sin(x * 0.22 + 0.7) * Math.cos(z * 0.22 - 0.4));
  const ridge2 = Math.abs(Math.sin((x + z) * 0.36)) * 0.55;
  const micro = Math.sin(x * 1.1) * Math.cos(z * 1.1) * 0.16;
  const peak = Math.pow(ridge1 + ridge2, 1.4) * 5.2 + micro;
  return t * t * (1.25 + Math.max(0, peak));
}

function OrbitalCameraAndIgloo({ scrollProgressRef }: IglooMotionSceneProps) {
  const { camera } = useThree();
  const terrainMeshRef = useRef<THREE.Mesh>(null);
  const waterWireRef = useRef<THREE.Mesh>(null);
  const iglooBlocksGroupRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const shardsRef = useRef<THREE.Group>(null);
  const snowRef = useRef<THREE.Points>(null);

  const smoothProgress = useRef(0);
  const windowPointer = useRef(new THREE.Vector2(0, 0));
  const prevPointer = useRef(new THREE.Vector2(0, 0));
  const rippleEnergy = useRef(0);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const hoveredIdxRef = useRef<number>(-1);
  const tempTargetPos = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      windowPointer.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const iglooBlocks = useMemo(() => buildIglooBlocks(), []);

  // Vertex-colored 60x60 Arctic mountain basin (valley ice -> granite -> snow peaks)
  const mountainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(60, 60, 80, 80);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cValley = new THREE.Color("#162336");
    const cRock = new THREE.Color("#364D6B");
    const cSnow = new THREE.Color("#D6E2F0");
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = mountainHeightAt(x, z);
      pos.setY(i, -0.82 + h);

      if (h < 0.25) {
        tmp.copy(cValley).lerp(cRock, h / 0.25);
      } else if (h < 2.2) {
        tmp.copy(cRock).lerp(cSnow, (h - 0.25) / 1.95);
      } else {
        tmp.copy(cSnow);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  const baseMountainPositions = useMemo(() => {
    return new Float32Array(mountainGeo.attributes.position.array);
  }, [mountainGeo]);

  // Orbiting crystalline ice shards
  const shards = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const radius = 2.75 + (i % 3) * 0.55;
      const y = 0.2 + ((i * 5) % 7) * 0.2;
      const scale = 0.12 + (i % 4) * 0.045;
      return { angle, radius, y, scale, idx: i };
    });
  }, []);

  // Sub-zero drifting snowfall
  const snowPositions = useMemo(() => {
    const count = 400;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = ((i * 37) % 180) / 10 - 9;
      arr[i * 3 + 1] = ((i * 53) % 90) / 10 - 1;
      arr[i * 3 + 2] = ((i * 71) % 180) / 10 - 9;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Shortest-path circular lerp around 0..1 for infinite wrap
    const target = scrollProgressRef.current;
    let diff = target - smoothProgress.current;
    if (diff > 0.5) diff -= 1;
    if (diff < -0.5) diff += 1;
    smoothProgress.current =
      (smoothProgress.current + diff * Math.min(1, dt * 8) + 1) % 1;

    const p = smoothProgress.current;
    const theta = p * Math.PI * 2;

    const radius = 5.4 + Math.sin(theta * 2) * 0.9;
    const camY = 1.35 + Math.sin(theta) * 0.65 + windowPointer.current.y * 0.3;
    const camX = Math.sin(theta) * radius + windowPointer.current.x * 0.35;
    const camZ = Math.cos(theta) * radius;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 0.28, 0);

    // Raycast against igloo blocks so hovering raises the hovered block slightly
    if (iglooBlocksGroupRef.current) {
      raycaster.setFromCamera(windowPointer.current, camera);
      const hits = raycaster.intersectObjects(
        iglooBlocksGroupRef.current.children,
        false
      );
      if (hits.length > 0) {
        const hitIdx = Number(hits[0].object.userData.blockIndex ?? -1);
        hoveredIdxRef.current = hitIdx;
      } else {
        hoveredIdxRef.current = -1;
      }

      const children = iglooBlocksGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i] as THREE.Mesh;
        const spec = iglooBlocks[i];
        if (!spec) continue;
        const isHovered = i === hoveredIdxRef.current;
        const lift = isHovered ? 0.18 : 0;

        tempTargetPos
          .copy(spec.basePosition)
          .addScaledVector(spec.normal, lift);
        mesh.position.lerp(tempTargetPos, Math.min(1, dt * 12));

        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        if (mat && mat.emissiveIntensity !== undefined) {
          mat.emissiveIntensity = THREE.MathUtils.lerp(
            mat.emissiveIntensity,
            isHovered ? 0.45 : 0,
            dt * 10
          );
        }
      }
    }

    // Track pointer velocity to excite water-like ripples in the central glacial basin
    const dx = windowPointer.current.x - prevPointer.current.x;
    const dy = windowPointer.current.y - prevPointer.current.y;
    const pointerSpeed = Math.min(Math.hypot(dx, dy) * 26, 2.2);
    rippleEnergy.current = THREE.MathUtils.lerp(
      rippleEnergy.current,
      0.35 + pointerSpeed,
      dt * 5
    );
    prevPointer.current.copy(windowPointer.current);

    const cursorX = windowPointer.current.x * 4.2;
    const cursorZ = -windowPointer.current.y * 4.2;

    if (terrainMeshRef.current && waterWireRef.current) {
      const pos = terrainMeshRef.current.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = baseMountainPositions[i * 3];
        const by = baseMountainPositions[i * 3 + 1];
        const bz = baseMountainPositions[i * 3 + 2];

        const distFromCenter = Math.hypot(bx, bz);
        if (distFromCenter < 7.5) {
          const blend = 1 - Math.max(0, (distFromCenter - 4.5) / 3.0);
          const dCursor = Math.hypot(bx - cursorX, bz - cursorZ);
          const cursorRipple =
            Math.sin(dCursor * 2.2 - t * 4.4) *
            Math.exp(-dCursor * 0.25) *
            rippleEnergy.current *
            0.35;
          const ambientSwell =
            Math.sin(bx * 0.6 + t * 1.2) *
            Math.cos(bz * 0.6 - t * 0.95) *
            0.1;
          pos.setY(i, by + (ambientSwell + cursorRipple) * blend);
        }
      }
      pos.needsUpdate = true;
    }

    if (shardsRef.current) {
      shardsRef.current.rotation.y = t * 0.14 + theta * 0.5;
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= dt * 0.45;
      innerCoreRef.current.rotation.x += dt * 0.25;
    }

    if (snowRef.current) {
      const pos = snowRef.current.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 0.65;
        if (y < -1.5) y = 7.0;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <>
      <fog attach="fog" args={["#11151E", 8, 28]} />
      <ambientLight intensity={0.85} color="#DCE6F2" />
      <directionalLight position={[6, 11, 6]} intensity={2.2} color="#FFFFFF" />
      <pointLight position={[-5, 4, -4]} intensity={1.4} color="#BFDBFE" />
      <pointLight position={[0, 0.7, 0]} intensity={2.0} color="#93C5FD" />

      {/* Solid Block-Built Glacial Igloo */}
      <group position={[0, -0.8, 0]}>
        <mesh>
          <sphereGeometry
            args={[1.55, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]}
          />
          <meshStandardMaterial
            color="#263549"
            roughness={0.45}
            metalness={0.2}
          />
        </mesh>

        <group ref={iglooBlocksGroupRef}>
          {iglooBlocks.map((b, idx) => (
            <mesh
              key={idx}
              userData={{ blockIndex: idx }}
              position={[b.basePosition.x, b.basePosition.y, b.basePosition.z]}
              rotation={b.rotation}
              scale={b.scale}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshPhysicalMaterial
                color={b.shade}
                emissive="#93C5FD"
                emissiveIntensity={0}
                roughness={0.22}
                metalness={0.14}
                flatShading
              />
            </mesh>
          ))}
        </group>

        {/* Inner Luminous Crystal Core visible inside entrance arch */}
        <mesh ref={innerCoreRef} position={[0, 0.52, 0.45]}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial
            color="#BFDBFE"
            emissive="#60A5FA"
            emissiveIntensity={1.2}
            wireframe
          />
        </mesh>
      </group>

      {/* Orbiting Ice Shards */}
      <group ref={shardsRef} position={[0, 0.25, 0]}>
        {shards.map((s) => (
          <mesh
            key={s.idx}
            position={[
              Math.cos(s.angle) * s.radius,
              s.y,
              Math.sin(s.angle) * s.radius,
            ]}
            rotation={[s.idx * 0.5, s.idx * 0.8, 0]}
            scale={s.scale}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#BFDBFE"
              metalness={0.45}
              roughness={0.14}
              flatShading
            />
          </mesh>
        ))}
      </group>

      {/* Vertex-Colored Alpine Mountain Terrain + Water-Reactive Wireframe */}
      <mesh ref={terrainMeshRef} geometry={mountainGeo}>
        <meshStandardMaterial
          vertexColors
          roughness={0.8}
          metalness={0.1}
          flatShading
        />
      </mesh>
      <mesh ref={waterWireRef} geometry={mountainGeo} position={[0, 0.018, 0]}>
        <meshBasicMaterial
          color="#93C5FD"
          wireframe
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* Sub-Zero Snowfall */}
      <points ref={snowRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[snowPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#E8EDF5"
          size={0.04}
          transparent
          opacity={0.75}
          sizeAttenuation
        />
      </points>
    </>
  );
}

function StaticIglooFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
      <svg
        viewBox="0 0 220 160"
        className="h-44 w-60"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M40 120 A70 70 0 0 1 180 120 Z"
          stroke="#BFDBFE"
          strokeWidth="1.5"
        />
        <line x1="46" y1="100" x2="174" y2="100" stroke="#94A0B8" strokeWidth="1" />
        <line x1="58" y1="80" x2="162" y2="80" stroke="#94A0B8" strokeWidth="1" />
        <line x1="78" y1="62" x2="142" y2="62" stroke="#94A0B8" strokeWidth="1" />
      </svg>
      <span className="mt-3 text-xs uppercase tracking-widest text-[var(--ink-muted)]">
        SUBZERO IGLOO // REDUCED MOTION
      </span>
    </div>
  );
}

export function IglooHeroCanvas({ scrollProgressRef }: IglooMotionSceneProps) {
  return (
    <WebGLCanvasShell
      cameraPosition={[0, 1.35, 5.4]}
      fov={45}
      ariaLabel="Full-screen 3D solid block-built glacial igloo with hover-reactive blocks and alpine mountains"
      fallback={<StaticIglooFallback />}
      className="h-full w-full"
    >
      <OrbitalCameraAndIgloo scrollProgressRef={scrollProgressRef} />
    </WebGLCanvasShell>
  );
}
