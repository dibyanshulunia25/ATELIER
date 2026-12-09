"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import { WebGLCanvasShell } from "@/components/shell/WebGLCanvasShell";

export interface SpatialSceneProps {
  targetProgressRef: React.MutableRefObject<number>;
  inspectedId: number | null;
  onSelectMonolith: (id: number) => void;
  onTelemetryUpdate: (zDepth: number, velocity: number, activeSector: number) => void;
}

interface IglooBlockSpec {
  basePosition: THREE.Vector3;
  normal: THREE.Vector3;
  rot: [number, number, number];
  scale: [number, number, number];
  liftFactor: number;
  tiltSeed: number;
}

function buildIglooMasonry(): IglooBlockSpec[] {
  const blocks: IglooBlockSpec[] = [];
  const radius = 1.58;
  const rows = 6;
  const dummy = new THREE.Object3D();
  const rowHeight = ((radius * Math.PI * 0.46) / rows) * 1.07;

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

      if (r < 3 && Math.abs(x) < 0.5 && z > 0.6) continue;

      dummy.position.set(x, y, z);
      dummy.lookAt(x * 2, y * 2, z * 2);

      const basePosition = new THREE.Vector3(x, y, z);
      const normal = basePosition.clone().normalize();

      const hash = ((r * 7 + c * 13 + 3) % 11) / 10; // 0.0 .. 1.0
      blocks.push({
        basePosition,
        normal,
        rot: [dummy.rotation.x, dummy.rotation.y, dummy.rotation.z],
        scale: [(circumference / count) * 1.04, rowHeight, 0.24],
        liftFactor: 0.45 + hash * 1.15, // Uneven 0.45x .. 1.60x sculptural lift
        tiltSeed: (hash - 0.5) * 0.14,
      });
    }
  }

  // Keystone cap
  blocks.push({
    basePosition: new THREE.Vector3(0, radius * 0.99, 0),
    normal: new THREE.Vector3(0, 1, 0),
    rot: [0, 0, 0],
    scale: [0.56, 0.2, 0.56],
    liftFactor: 1.45,
    tiltSeed: 0.05,
  });

  // Arched entrance tunnel
  for (let t = 0; t < 3; t++) {
    const zPos = 1.48 + t * 0.26;
    for (let a = 0; a < 5; a++) {
      const archAngle = (a / 4) * Math.PI - Math.PI / 2;
      const ax = Math.sin(archAngle) * 0.5;
      const ay = Math.cos(archAngle) * 0.48 + 0.14;
      const basePosition = new THREE.Vector3(ax, ay, zPos);
      const normal = new THREE.Vector3(
        Math.sin(archAngle),
        Math.cos(archAngle),
        0.15
      ).normalize();

      const hash = ((t * 5 + a * 9) % 7) / 6;
      blocks.push({
        basePosition,
        normal,
        rot: [0, 0, -archAngle],
        scale: [0.28, 0.2, 0.27],
        liftFactor: 0.55 + hash * 0.95,
        tiltSeed: (hash - 0.5) * 0.12,
      });
    }
  }

  return blocks;
}

// 4 Waypoints arranged on a closed circular/elliptical loop so scrolling up/down is 100% seamless
const WAYPOINT_POSITIONS: readonly [number, number, number][] = [
  [0, -1.1, 0],       // 01: Igloo (rest origin)
  [18, 0.2, -18],     // 02: Refractive Crystal Shard
  [0, 0.2, -36],      // 03: Orbital Portal
  [-18, -0.1, -18],   // 04: Particle Chamber
];

function SpatialCorridorContent({
  targetProgressRef,
  inspectedId,
  onSelectMonolith,
  onTelemetryUpdate,
}: SpatialSceneProps) {
  const { camera } = useThree();
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [visibleSectors, setVisibleSectors] = useState<boolean[]>([
    true,
    false,
    false,
    false,
  ]);

  const smoothProgress = useRef(0);
  const lastTelemetryTime = useRef(0);
  const iglooBlocksGroupRef = useRef<THREE.Group>(null);
  const innerLightRef = useRef<THREE.PointLight>(null);
  const hoverLightRef = useRef<THREE.PointLight>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const shardRef = useRef<THREE.Mesh>(null);
  const portalRef = useRef<THREE.Group>(null);
  const chamberPointsRef = useRef<THREE.Points>(null);
  const dustRef = useRef<THREE.Points>(null);

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const hoveredBlockPos = useRef<THREE.Vector3 | null>(null);
  const hoverEnergy = useRef(0);
  const tempTargetPos = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  const iglooBlocks = useMemo(() => buildIglooMasonry(), []);

  // Subtle atmospheric dust around the 3D loop
  const dustPositions = useMemo(() => {
    const count = 600;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (((i * 73) % 440) / 10) - 22;
      arr[i * 3 + 1] = (((i * 41) % 140) / 10) - 5;
      arr[i * 3 + 2] = -(((i * 97) % 460) / 10) + 8;
    }
    return arr;
  }, []);

  // Waypoint 04 point-cloud crystalline monolith
  const chamberCloud = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.55, 4);
    const arr = new Float32Array(geo.attributes.position.array);
    geo.dispose();
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const dampSpeed = inspectedId !== null ? 2.5 : 6.0;
    const prevP = smoothProgress.current;
    smoothProgress.current = THREE.MathUtils.lerp(
      smoothProgress.current,
      targetProgressRef.current,
      Math.min(1, dt * dampSpeed)
    );
    const p = smoothProgress.current;
    const velocity = Math.abs(p - prevP) / Math.max(dt, 0.001);

    // Closed 3D orbital loop: p=0 -> (0, 0.45, +5.6) looking at Igloo (0, 0, 0)
    // p=0.25 -> (18, 0.45, -12.4) looking at Shard (18, 0.2, -18)
    // p=0.50 -> (0, 0.45, -30.4) looking at Portal (0, 0.2, -36)
    // p=0.75 -> (-18, 0.45, -12.4) looking at Chamber (-18, -0.1, -18)
    // p=1.00 or -1.00 -> smoothly returns to (0, 0.45, +5.6)!
    const theta = p * Math.PI * 2;
    const camX = Math.sin(theta) * 18 + state.pointer.x * 0.55;
    const camZ = -18 + Math.cos(theta) * 23.6;
    const camY = 0.45 + state.pointer.y * 0.4;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, dt * 6);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, dt * 6);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, dt * 6);

    // Look slightly ahead along the loop toward the nearest waypoint center
    const lookX = Math.sin(theta) * 18;
    const lookZ = -18 + Math.cos(theta) * 18;
    lookTarget.set(lookX + state.pointer.x * 0.15, 0.1, lookZ);
    camera.lookAt(lookTarget);

    // Raycast against igloo blocks for 4-5 neighbor cluster lift + bright inner light
    if (iglooBlocksGroupRef.current) {
      raycaster.setFromCamera(state.pointer, camera);
      const hits = raycaster.intersectObjects(
        iglooBlocksGroupRef.current.children,
        false
      );
      if (hits.length > 0) {
        const hitIdx = Number(hits[0].object.userData.blockIndex ?? -1);
        const hitSpec = iglooBlocks[hitIdx];
        hoveredBlockPos.current = hitSpec ? hitSpec.basePosition : null;
      } else {
        hoveredBlockPos.current = null;
      }

      const isHoveringIgloo = hoveredBlockPos.current !== null;
      hoverEnergy.current = THREE.MathUtils.lerp(
        hoverEnergy.current,
        isHoveringIgloo ? 1 : 0,
        dt * 8
      );

      const children = iglooBlocksGroupRef.current.children;
      const clusterRadius = 0.95; // Captures hovered block + 4-5 nearest neighbors
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i] as THREE.Mesh;
        const spec = iglooBlocks[i];
        if (!spec) continue;

        let weight = 0;
        let lift = 0;
        if (hoveredBlockPos.current) {
          const dist = spec.basePosition.distanceTo(hoveredBlockPos.current);
          if (dist < clusterRadius) {
            weight = Math.pow(1 - dist / clusterRadius, 0.7);
            lift = 0.42 * weight * spec.liftFactor;
          }
        }

        tempTargetPos
          .copy(spec.basePosition)
          .addScaledVector(spec.normal, lift);
        mesh.position.lerp(tempTargetPos, Math.min(1, dt * 12));
        mesh.rotation.x = THREE.MathUtils.lerp(
          mesh.rotation.x,
          spec.rot[0] + weight * spec.tiltSeed,
          dt * 10
        );
        mesh.rotation.z = THREE.MathUtils.lerp(
          mesh.rotation.z,
          spec.rot[2] - weight * spec.tiltSeed,
          dt * 10
        );

        // Bright luminous rim/glow around the raised blocks
        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        if (mat && mat.emissiveIntensity !== undefined) {
          mat.emissiveIntensity = THREE.MathUtils.lerp(
            mat.emissiveIntensity,
            weight * 1.45,
            dt * 12
          );
        }
      }

      // Position bright halo light around the raised block cluster
      if (hoverLightRef.current) {
        if (hoveredBlockPos.current) {
          tempTargetPos
            .copy(hoveredBlockPos.current)
            .addScaledVector(hoveredBlockPos.current.clone().normalize(), 0.7);
          hoverLightRef.current.position.lerp(tempTargetPos, Math.min(1, dt * 12));
        }
        hoverLightRef.current.intensity = THREE.MathUtils.lerp(
          hoverLightRef.current.intensity,
          isHoveringIgloo ? 8.0 : 0,
          dt * 10
        );
      }

      // Brighten inner igloo light significantly when blocks rise
      if (innerLightRef.current) {
        innerLightRef.current.intensity = THREE.MathUtils.lerp(
          innerLightRef.current.intensity,
          isHoveringIgloo ? 11.0 : 2.2,
          dt * 8
        );
      }
      if (innerCoreRef.current) {
        const mat = innerCoreRef.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          isHoveringIgloo ? 5.2 : 1.4,
          dt * 8
        );
        innerCoreRef.current.rotation.y += dt * (isHoveringIgloo ? 1.4 : 0.35);
      }
    }

    // Throttle React HUD & visibility updates (~15 Hz)
    if (t - lastTelemetryTime.current > 0.065) {
      lastTelemetryTime.current = t;
      const wrapped = ((p % 1) + 1) % 1;
      const sector = Math.min(3, Math.floor(((wrapped + 0.125) % 1) * 4));
      onTelemetryUpdate(camZ, velocity * 36.8, sector);

      // Show other artifacts ONLY when scrolling near them (hidden at rest on Igloo)
      const nextVis = WAYPOINT_POSITIONS.map(([wx, , wz], idx) => {
        if (idx === 0) return true;
        const distToCam = Math.hypot(camera.position.x - wx, camera.position.z - wz);
        return distToCam < 18.5;
      });
      setVisibleSectors((prev) =>
        prev.every((v, i) => v === nextVis[i]) ? prev : nextVis
      );
    }

    if (shardRef.current) {
      shardRef.current.rotation.y += dt * 0.35;
      shardRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    }
    if (portalRef.current) {
      portalRef.current.rotation.z += dt * 0.22;
    }
    if (chamberPointsRef.current) {
      chamberPointsRef.current.rotation.y -= dt * 0.28;
    }
    if (dustRef.current) {
      dustRef.current.rotation.y = Math.sin(t * 0.04) * 0.03;
    }
  });

  const isActiveHighlight = (id: number) => hoveredId === id || inspectedId === id;

  return (
    <>
      <color attach="background" args={["#090C10"]} />
      <fogExp2 attach="fog" args={["#090C10", 0.068]} />

      <ambientLight intensity={0.6} color="#8FA3B8" />
      <directionalLight position={[6, 10, 8]} intensity={1.8} color="#E6EEF8" />

      {/* Atmospheric Crystalline Dust */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[dustPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#E6EEF8"
          size={0.042}
          transparent
          opacity={0.5}
          sizeAttenuation
        />
      </points>

      {/* WAYPOINT 01: Clean Solid Block-Built Glacial Igloo (3/4 side view) */}
      <group
        position={WAYPOINT_POSITIONS[0]}
        rotation={[0, Math.PI * 0.35, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId(0);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectMonolith(0);
        }}
      >
        <pointLight
          ref={innerLightRef}
          position={[0, 0.7, 0.25]}
          intensity={2.2}
          color="#BAE6FD"
          distance={9}
        />
        <pointLight
          ref={hoverLightRef}
          position={[0, 1.2, 1.8]}
          intensity={0}
          color="#E0F2FE"
          distance={4.5}
        />

        <group ref={iglooBlocksGroupRef}>
          {iglooBlocks.map((b, i) => (
            <mesh
              key={i}
              userData={{ blockIndex: i }}
              position={[b.basePosition.x, b.basePosition.y, b.basePosition.z]}
              rotation={b.rot}
              scale={b.scale}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshPhysicalMaterial
                color="#B8C7D9"
                emissive="#7DD3FC"
                emissiveIntensity={0}
                roughness={0.14}
                metalness={0.08}
                clearcoat={0.6}
                clearcoatRoughness={0.15}
                flatShading
              />
              <Edges
                threshold={15}
                color={isActiveHighlight(0) ? "#38BDF8" : "#E6EEF8"}
              />
            </mesh>
          ))}
        </group>

        {/* Bright Inner Core visible when blocks rise */}
        <mesh ref={innerCoreRef} position={[0, 0.55, 0.25]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#E6EEF8"
            emissive="#7DD3FC"
            emissiveIntensity={1.4}
          />
        </mesh>
      </group>

      {/* WAYPOINT 02: Refractive Ice Crystal Shard (visible only while scrolling near it) */}
      {visibleSectors[1] && (
        <group position={WAYPOINT_POSITIONS[1]}>
          <pointLight position={[0, 1, 2]} intensity={2.4} color="#38BDF8" distance={14} />
          <mesh
            ref={shardRef}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(1);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectMonolith(1);
            }}
          >
            <octahedronGeometry args={[1.65, 0]} />
            <meshPhysicalMaterial
              color="#CBE2F8"
              transmission={0.72}
              ior={1.45}
              thickness={1.2}
              roughness={0.12}
              metalness={0.05}
              iridescence={0.75}
            />
            <Edges
              threshold={15}
              color={isActiveHighlight(1) ? "#38BDF8" : "#8FA3B8"}
            />
          </mesh>
        </group>
      )}

      {/* WAYPOINT 03: Segmented Orbital Portal Ring (visible only while scrolling near it) */}
      {visibleSectors[2] && (
        <group
          ref={portalRef}
          position={WAYPOINT_POSITIONS[2]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId(2);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredId(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectMonolith(2);
          }}
        >
          <pointLight position={[0, 0, 2]} intensity={2.4} color="#38BDF8" distance={14} />
          <mesh>
            <torusGeometry args={[2.1, 0.08, 16, 64]} />
            <meshPhysicalMaterial
              color="#E6EEF8"
              emissive="#38BDF8"
              emissiveIntensity={isActiveHighlight(2) ? 1.1 : 0.45}
              roughness={0.15}
              metalness={0.6}
            />
            {isActiveHighlight(2) && <Edges threshold={15} color="#38BDF8" />}
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[1.55, 0.04, 12, 48]} />
            <meshStandardMaterial color="#8FA3B8" wireframe />
          </mesh>
        </group>
      )}

      {/* WAYPOINT 04: Particle Chamber (visible only while scrolling near it) */}
      {visibleSectors[3] && (
        <group
          position={WAYPOINT_POSITIONS[3]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId(3);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredId(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectMonolith(3);
          }}
        >
          <pointLight position={[0, 1.2, 2]} intensity={2.4} color="#E6EEF8" distance={14} />
          <points ref={chamberPointsRef}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[chamberCloud, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              color={isActiveHighlight(3) ? "#38BDF8" : "#E6EEF8"}
              size={0.055}
              sizeAttenuation
            />
          </points>

          <mesh position={[0, 2.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.9, 0.025, 12, 64]} />
            <meshStandardMaterial
              color="#E6EEF8"
              emissive="#E6EEF8"
              emissiveIntensity={1.4}
            />
          </mesh>

          <mesh position={[0, -1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.6, 2.2, 48]} />
            <meshBasicMaterial
              color="#38BDF8"
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
    </>
  );
}

function StaticSpatialFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#090C10] p-8 text-center">
      <svg viewBox="0 0 220 140" className="h-36 w-56" fill="none" aria-hidden="true">
        <circle cx="110" cy="70" r="52" stroke="#38BDF8" strokeOpacity="0.45" />
        <circle cx="110" cy="70" r="32" stroke="#E6EEF8" strokeOpacity="0.7" />
        <line x1="20" y1="70" x2="200" y2="70" stroke="#8FA3B8" strokeOpacity="0.35" />
      </svg>
      <span className="mt-3 text-[11px] uppercase tracking-[0.18em] text-[#8FA3B8]">
        IGLOO // SPATIAL CORRIDOR — REDUCED MOTION
      </span>
    </div>
  );
}

export function IglooSpatialScene(props: SpatialSceneProps) {
  return (
    <WebGLCanvasShell
      cameraPosition={[0, 0.45, 5.6]}
      fov={48}
      ariaLabel="Full-viewport spatial WebGL glacial igloo and bidirectional infinite corridor"
      fallback={<StaticSpatialFallback />}
      className="h-full w-full"
    >
      <SpatialCorridorContent {...props} />
    </WebGLCanvasShell>
  );
}
