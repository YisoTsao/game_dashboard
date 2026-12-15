import { Float, Sparkles, Stars } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { STATUS_COLORS, gameLevel } from '../theme';
import type { Game, StatusLevel, StatusReport } from '../types';

interface Props {
  games: Game[];
  report?: StatusReport;
  featuredId: string;
  onPick: (id: string) => void;
  reducedMotion: boolean;
}

/**
 * The hero scene: every game is a floating crystal on a slowly turning ring.
 * The featured game swings to the front and glows; the ring under each crystal is its status light.
 */
export default function CrystalOrbit({ games, report, featuredId, onPick, reducedMotion }: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.4, 9.6], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[0, 8, 6]} intensity={1.3} />
      <pointLight position={[-6, 4, 4]} intensity={70} color="#FF6AD5" />
      <pointLight position={[6, 3, 5]} intensity={70} color="#4DE1FF" />
      <Stars radius={60} depth={30} count={1600} factor={3} saturation={0} fade speed={reducedMotion ? 0 : 0.6} />
      <Sparkles count={50} scale={[14, 6, 8]} size={2.4} speed={reducedMotion ? 0 : 0.3} color="#C9B8FF" />
      <Ring games={games} report={report} featuredId={featuredId} onPick={onPick} reducedMotion={reducedMotion} />
      <Stage />
    </Canvas>
  );
}

/** Radial glow used behind each crystal (additive sprite). */
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

/** Shortest signed difference between two angles. */
function angleDelta(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function Ring({ games, report, featuredId, onPick, reducedMotion }: Props) {
  const group = useRef<THREE.Group>(null);
  const glow = useGlowTexture();
  const radius = Math.max(2.6, games.length * 0.42);
  const step = (Math.PI * 2) / Math.max(games.length, 1);
  const featuredIndex = Math.max(0, games.findIndex((g) => g.id === featuredId));

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    // Crystal i sits at angle i*step; turning the ring by -i*step brings it to the front (+z).
    const target = -featuredIndex * step;
    const k = 1 - Math.exp(-dt * (reducedMotion ? 12 : 3));
    g.rotation.y += angleDelta(g.rotation.y, target) * k;
  });

  return (
    <group ref={group} position={[0, 0.1, 0]}>
      {games.map((game, i) => (
        <Crystal
          key={game.id}
          game={game}
          level={gameLevel(report, game.id)}
          angle={i * step}
          radius={radius}
          active={game.id === featuredId}
          glow={glow}
          onPick={() => onPick(game.id)}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}

interface CrystalProps {
  game: Game;
  level: StatusLevel;
  angle: number;
  radius: number;
  active: boolean;
  glow: THREE.Texture;
  onPick: () => void;
  reducedMotion: boolean;
}

function Crystal({ game, level, angle, radius, active, glow, onPick, reducedMotion }: CrystalProps) {
  const holder = useRef<THREE.Group>(null);
  const gem = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const color = useMemo(() => new THREE.Color(game.color), [game.color]);
  const statusColor = STATUS_COLORS[level];

  useFrame((_, dt) => {
    const h = holder.current;
    if (h) {
      const target = active ? 1.3 : hover ? 1.08 : 0.86;
      h.scale.setScalar(THREE.MathUtils.lerp(h.scale.x, target, 1 - Math.exp(-dt * 6)));
    }
    if (gem.current && !reducedMotion) gem.current.rotation.y += dt * (active ? 0.9 : 0.3);
  });

  return (
    <group position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]}>
      <group
        ref={holder}
        onClick={(e) => {
          e.stopPropagation();
          onPick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = '';
        }}
      >
        <Float speed={reducedMotion ? 0 : 1.6} floatIntensity={0.5} rotationIntensity={0.15}>
          <mesh ref={gem} scale={[1, 1.45, 1]}>
            <octahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={active ? 0.6 : 0.28}
              flatShading
              roughness={0.12}
              metalness={0.3}
            />
          </mesh>
          {/* Bright inner core */}
          <mesh scale={[0.32, 0.5, 0.32]}>
            <octahedronGeometry args={[0.72, 0]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={active ? 0.85 : 0.4} toneMapped={false} />
          </mesh>
          <sprite scale={active ? [3.2, 3.2, 1] : [2.2, 2.2, 1]}>
            <spriteMaterial
              map={glow}
              color={color}
              transparent
              opacity={active ? 0.75 : 0.35}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </Float>
        {/* Status light: a glowing ring on the pedestal */}
        <mesh rotation-x={-Math.PI / 2} position-y={-1.2}>
          <torusGeometry args={[0.62, 0.05, 12, 56]} />
          <meshBasicMaterial color={statusColor} toneMapped={false} />
        </mesh>
        <mesh position-y={-1.32}>
          <cylinderGeometry args={[0.7, 0.85, 0.18, 6]} />
          <meshStandardMaterial color="#221F55" roughness={0.6} metalness={0.4} flatShading />
        </mesh>
      </group>
    </group>
  );
}

/** A faint floor disc with orbit lines, so the ring reads as a stage. */
function Stage() {
  return (
    <group position-y={-1.45}>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[7.5, 64]} />
        <meshBasicMaterial color="#1A1748" transparent opacity={0.45} />
      </mesh>
      {[2.2, 3.8, 5.4].map((r) => (
        <mesh key={r} rotation-x={-Math.PI / 2} position-y={0.01}>
          <ringGeometry args={[r - 0.015, r + 0.015, 96]} />
          <meshBasicMaterial color="#6E63D9" transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}
