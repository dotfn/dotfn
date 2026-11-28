'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface HeroWorkshopSceneProps {
  theme: 'light' | 'dark';
  compact: boolean;
  active: boolean;
  impulseToken: number;
  onReady?: () => void;
}

interface Palette {
  plateBase: string;
  plateCode: string;
  plateDesign: string;
  plateTop: string;
  trim: string;
  emerald: string;
  emeraldEmissive: string;
  amber: string;
  ringPrimary: string;
  ringSecondary: string;
  particle: string;
  keyLight: string;
  rimLight: string;
  ambientIntensity: number;
}

const PALETTES: Record<'light' | 'dark', Palette> = {
  light: {
    plateBase: '#27231d',
    plateCode: '#d8d2c6',
    plateDesign: '#ece7dc',
    plateTop: '#fbf9f4',
    trim: '#9a9285',
    emerald: '#0e8550',
    emeraldEmissive: '#0a6d40',
    amber: '#c77c16',
    ringPrimary: '#0e8550',
    ringSecondary: '#7e7567',
    particle: '#0e8550',
    keyLight: '#fff7ea',
    rimLight: '#36c982',
    ambientIntensity: 0.95,
  },
  dark: {
    plateBase: '#181512',
    plateCode: '#26221d',
    plateDesign: '#332e27',
    plateTop: '#433d35',
    trim: '#756d61',
    emerald: '#4ccd84',
    emeraldEmissive: '#2fb86c',
    amber: '#f6b24d',
    ringPrimary: '#4ccd84',
    ringSecondary: '#9c9282',
    particle: '#59d38c',
    keyLight: '#fff3e0',
    rimLight: '#4ccd84',
    ambientIntensity: 0.72,
  },
};

const BASE_ROTATION = new THREE.Euler(0.42, -0.58, 0.08);
const LAYER_Y = [-0.72, -0.24, 0.24, 0.72] as const;

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  phase: number;
  scale: number;
}

function createParticles(count: number): ParticleSeed[] {
  // Deterministic PRNG so layout/positions are stable across mounts
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  return Array.from({ length: count }, () => {
    const angle = rand() * Math.PI * 2;
    const radius = 1.6 + rand() * 1.45;
    return {
      x: Math.cos(angle) * radius,
      y: (rand() - 0.5) * 2.5,
      z: Math.sin(angle) * radius * 0.7,
      speed: 0.35 + rand() * 0.55,
      phase: rand() * Math.PI * 2,
      scale: 0.02 + rand() * 0.024,
    };
  });
}

function KineticStack({
  theme,
  compact,
  impulseToken,
}: {
  theme: 'light' | 'dark';
  compact: boolean;
  impulseToken: number;
}) {
  const palette = PALETTES[theme];
  const rootRef = useRef<THREE.Group>(null);
  const layerRefs = useRef<(THREE.Group | null)[]>([]);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const instancedRef = useRef<THREE.InstancedMesh>(null);

  const pointerTarget = useRef({ x: 0, y: 0 });
  const scrollTarget = useRef(0);
  const impulse = useRef({ value: 0, velocity: 0, lastToken: impulseToken });

  const particleCount = compact ? 18 : 44;
  const seeds = useMemo(() => createParticles(particleCount), [particleCount]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointerTarget.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const onScroll = () => {
      const vh = Math.max(window.innerHeight, 600);
      scrollTarget.current = Math.min(1, Math.max(0, window.scrollY / (vh * 0.9)));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (impulseToken !== impulse.current.lastToken) {
      impulse.current.lastToken = impulseToken;
      impulse.current.velocity += 5.2;
    }
  }, [impulseToken]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const damp = 1 - Math.exp(-5.5 * dt);

    // Underdamped spring for click/tap impulse (echoing brewmenu/beer.ts & lumus/roomScene.ts)
    const acc = -34 * impulse.current.value - 5.2 * impulse.current.velocity;
    impulse.current.velocity += acc * dt;
    impulse.current.value += impulse.current.velocity * dt;
    const pulse = Math.max(-0.2, impulse.current.value);

    const scrollP = scrollTarget.current;

    if (rootRef.current) {
      const targetRx = BASE_ROTATION.x - pointerTarget.current.y * 0.18 + scrollP * 0.22;
      const targetRy =
        BASE_ROTATION.y +
        pointerTarget.current.x * 0.28 +
        Math.sin(t * 0.35) * 0.06 +
        scrollP * 0.42;
      const targetRz = BASE_ROTATION.z - pointerTarget.current.x * 0.05;

      rootRef.current.rotation.x += (targetRx - rootRef.current.rotation.x) * damp;
      rootRef.current.rotation.y += (targetRy - rootRef.current.rotation.y) * damp;
      rootRef.current.rotation.z += (targetRz - rootRef.current.rotation.z) * damp;
      rootRef.current.position.y += (scrollP * -0.18 - rootRef.current.position.y) * damp;
    }

    // Fan the 4 product layers apart smoothly on scroll & ripple on click impulse
    layerRefs.current.forEach((layer, idx) => {
      if (!layer) return;
      const centered = idx - 1.5;
      const spreadY = LAYER_Y[idx] + centered * (scrollP * 0.34 + pulse * 0.22);
      const waveY = Math.sin(t * 1.15 + idx * 0.65) * 0.022;
      const fanRotY = centered * (scrollP * 0.14 + pulse * 0.09);

      layer.position.y += (spreadY + waveY - layer.position.y) * damp;
      layer.rotation.y += (fanRotY - layer.rotation.y) * damp;
    });

    // Core Signal Emerald ● dot + orbital calibration rings
    if (coreRef.current) {
      const coreScale = 1 + Math.max(0, pulse) * 0.22 + Math.sin(t * 1.8) * 0.025;
      coreRef.current.scale.setScalar(coreScale);
      const mat = coreRef.current.material as THREE.MeshPhysicalMaterial;
      mat.emissiveIntensity = (theme === 'dark' ? 0.85 : 0.42) + Math.max(0, pulse) * 0.85;
    }

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.32 + scrollP * 0.8;
      ringARef.current.rotation.x = 1.18 + Math.sin(t * 0.45) * 0.08;
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.24 - scrollP * 0.6;
      ringBRef.current.rotation.y = 0.65 + Math.cos(t * 0.38) * 0.1;
    }

    // Update instanced telemetry points in a single draw call
    if (instancedRef.current) {
      for (let i = 0; i < seeds.length; i += 1) {
        const s = seeds[i];
        const y = s.y + Math.sin(t * s.speed + s.phase) * 0.14 + scrollP * 0.25;
        dummy.position.set(
          s.x + Math.cos(t * 0.25 + s.phase) * 0.06,
          y,
          s.z + Math.sin(t * 0.25 + s.phase) * 0.06,
        );
        dummy.rotation.set(t * 0.4 + s.phase, t * 0.3, 0);
        dummy.scale.setScalar(s.scale * (1 + Math.max(0, pulse) * 0.35));
        dummy.updateMatrix();
        instancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const plateColors = [
    palette.plateBase,
    palette.plateCode,
    palette.plateDesign,
    palette.plateTop,
  ] as const;

  return (
    <group ref={rootRef} scale={compact ? 0.74 : 0.84} position={[0, -0.32, 0]}>
      {/* Four architectural product slabs (Problema → Diseño → Código → Producción) */}
      {LAYER_Y.map((y, index) => (
        <group
          key={y}
          ref={(el) => {
            layerRefs.current[index] = el;
          }}
          position={[0, y, 0]}
        >
          <RoundedBox args={[2.28, 0.13, 1.58]} radius={0.045} smoothness={4}>
            <meshStandardMaterial
              color={plateColors[index]}
              roughness={index === 3 ? 0.32 : 0.52}
              metalness={index === 0 ? 0.28 : 0.1}
            />
          </RoundedBox>

          {/* Precision front-edge accent telemetry strips */}
          {index === 0 ? (
            <mesh position={[-0.74, 0, 0.795]}>
              <boxGeometry args={[0.48, 0.03, 0.015]} />
              <meshStandardMaterial
                color={palette.emerald}
                emissive={palette.emeraldEmissive}
                emissiveIntensity={theme === 'dark' ? 0.9 : 0.4}
                roughness={0.3}
              />
            </mesh>
          ) : null}

          {index === 1 ? (
            <>
              <mesh position={[-0.52, 0.072, -0.18]}>
                <boxGeometry args={[0.88, 0.014, 0.08]} />
                <meshStandardMaterial color={palette.trim} roughness={0.5} metalness={0.25} />
              </mesh>
              <mesh position={[0.45, 0.072, 0.22]}>
                <boxGeometry args={[0.72, 0.014, 0.08]} />
                <meshStandardMaterial color={palette.emerald} roughness={0.35} />
              </mesh>
            </>
          ) : null}

          {index === 2 ? (
            <mesh position={[0.72, 0, 0.795]}>
              <boxGeometry args={[0.34, 0.032, 0.015]} />
              <meshStandardMaterial
                color={palette.amber}
                emissive={palette.amber}
                emissiveIntensity={theme === 'dark' ? 0.65 : 0.25}
                roughness={0.35}
              />
            </mesh>
          ) : null}

          {index === 3 ? (
            <>
              {/* Subtle recessed frame on top workbench slab */}
              <mesh position={[-0.64, 0.071, 0.36]}>
                <boxGeometry args={[0.62, 0.012, 0.06]} />
                <meshStandardMaterial color={palette.trim} roughness={0.45} metalness={0.2} />
              </mesh>
              <mesh position={[-0.78, 0.071, 0.5]}>
                <boxGeometry args={[0.34, 0.012, 0.06]} />
                <meshStandardMaterial color={palette.emerald} roughness={0.3} />
              </mesh>
            </>
          ) : null}
        </group>
      ))}

      {/* Floating Signal Emerald ●fn focal sphere + calibrated orbital rings */}
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.18}>
        <group position={[0.3, 1.24, 0.14]}>
          <mesh ref={coreRef}>
            <sphereGeometry args={[0.25, 32, 32]} />
            <meshPhysicalMaterial
              color={palette.emerald}
              emissive={palette.emeraldEmissive}
              emissiveIntensity={theme === 'dark' ? 0.85 : 0.42}
              roughness={0.18}
              metalness={0.12}
              clearcoat={0.9}
              clearcoatRoughness={0.12}
            />
          </mesh>

          <mesh ref={ringARef} rotation={[1.18, 0.2, 0]}>
            <torusGeometry args={[0.52, 0.012, 14, 64]} />
            <meshStandardMaterial
              color={palette.ringPrimary}
              roughness={0.28}
              metalness={0.65}
            />
          </mesh>

          <mesh ref={ringBRef} rotation={[0.52, 0.65, 0.4]}>
            <torusGeometry args={[0.7, 0.009, 12, 64]} />
            <meshStandardMaterial
              color={palette.ringSecondary}
              roughness={0.4}
              metalness={0.5}
              transparent
              opacity={0.7}
            />
          </mesh>
        </group>
      </Float>

      {/* Instanced micro telemetry lattice */}
      <instancedMesh ref={instancedRef} args={[undefined, undefined, seeds.length]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={palette.particle}
          emissive={palette.emeraldEmissive}
          emissiveIntensity={theme === 'dark' ? 0.55 : 0.2}
          roughness={0.35}
        />
      </instancedMesh>
    </group>
  );
}

export default function HeroWorkshopScene({
  theme,
  compact,
  active,
  impulseToken,
  onReady,
}: HeroWorkshopSceneProps) {
  const palette = PALETTES[theme];

  return (
    <Canvas
      frameloop={active ? 'always' : 'demand'}
      dpr={compact ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 0.25, 6.8], fov: 33, near: 0.1, far: 30 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={() => onReady?.()}
      className="h-full w-full"
    >
      <ambientLight intensity={palette.ambientIntensity} />
      <directionalLight position={[5, 7, 5]} intensity={1.75} color={palette.keyLight} />
      <directionalLight position={[-5, 2, -3]} intensity={0.95} color={palette.rimLight} />
      <pointLight position={[1.4, 2.2, 2.2]} intensity={1.4} distance={8} color={palette.emerald} />
      <KineticStack theme={theme} compact={compact} impulseToken={impulseToken} />
    </Canvas>
  );
}
