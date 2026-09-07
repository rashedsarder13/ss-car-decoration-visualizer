"use client";

import { useMemo } from "react";
import type { PublicVehicleCategory } from "@/lib/vehicles/public";

type VehicleProportions = {
  body: [number, number, number];
  cabin: [number, number, number];
  cabinY: number;
  cabinZ: number;
  bed?: [number, number, number];
  bedZ?: number;
};

const proportionsBySlug: Record<string, VehicleProportions> = {
  sedan: {
    body: [1.9, 0.55, 4.4],
    cabin: [1.7, 0.7, 2.1],
    cabinY: 0.85,
    cabinZ: -0.15,
  },
  suv: {
    body: [2.05, 0.7, 4.6],
    cabin: [1.85, 0.95, 2.4],
    cabinY: 1.05,
    cabinZ: -0.05,
  },
  "mpv-microbus": {
    body: [2.05, 0.75, 5.1],
    cabin: [1.9, 1.1, 3.4],
    cabinY: 1.15,
    cabinZ: 0.1,
  },
  "large-suv": {
    body: [2.2, 0.85, 5.0],
    cabin: [2.0, 1.15, 2.8],
    cabinY: 1.25,
    cabinZ: 0,
  },
  pickup: {
    body: [2.0, 0.65, 3.4],
    cabin: [1.8, 0.9, 1.8],
    cabinY: 1.0,
    cabinZ: 0.7,
    bed: [1.9, 0.45, 2.2],
    bedZ: -1.35,
  },
};

function Wheel({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
        <meshStandardMaterial color="#1f2933" roughness={0.85} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.18, 0.18, 0.3, 16]} />
        <meshStandardMaterial color="#9aa5b1" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Temporary stand-in geometry used until licensed GLB assets are provided.
 * Anchor mesh names match seed configJson so Phase 4 mapping can attach here.
 */
export function ProceduralVehicle({
  vehicle,
}: {
  vehicle: PublicVehicleCategory;
}) {
  const proportions = useMemo(
    () => proportionsBySlug[vehicle.slug] ?? proportionsBySlug.sedan,
    [vehicle.slug],
  );

  const halfLength = proportions.body[2] / 2;
  const halfWidth = proportions.body[0] / 2;

  return (
    <group>
      <mesh
        position={[0, proportions.body[1] / 2, 0]}
        castShadow
        receiveShadow
        name="Body"
      >
        <boxGeometry args={proportions.body} />
        <meshStandardMaterial color="#4b6a88" metalness={0.35} roughness={0.45} />
      </mesh>

      <mesh
        position={[0, proportions.cabinY, proportions.cabinZ]}
        castShadow
        name="Cabin"
      >
        <boxGeometry args={proportions.cabin} />
        <meshStandardMaterial
          color="#9ec9e0"
          transparent
          opacity={0.55}
          metalness={0.1}
          roughness={0.2}
        />
      </mesh>

      {proportions.bed ? (
        <mesh
          position={[0, proportions.bed[1] / 2 + 0.15, proportions.bedZ]}
          castShadow
          receiveShadow
          name="Bed"
        >
          <boxGeometry args={proportions.bed} />
          <meshStandardMaterial color="#3d5266" roughness={0.7} />
        </mesh>
      ) : null}

      <mesh
        position={[-0.45, 0.72, 0.55]}
        name="Seat_Driver"
        castShadow
      >
        <boxGeometry args={[0.55, 0.55, 0.55]} />
        <meshStandardMaterial color="#2f3b46" roughness={0.9} />
      </mesh>
      <mesh
        position={[0.45, 0.72, 0.55]}
        name="Seat_Passenger"
        castShadow
      >
        <boxGeometry args={[0.55, 0.55, 0.55]} />
        <meshStandardMaterial color="#2f3b46" roughness={0.9} />
      </mesh>

      <mesh
        position={[0, 0.12, 0.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        name="Floor_Front"
        receiveShadow
      >
        <planeGeometry args={[1.4, 1.1]} />
        <meshStandardMaterial color="#1b242c" roughness={1} />
      </mesh>

      <mesh
        position={[-0.35, 1.05, 0.95]}
        rotation={[0.2, 0, 0]}
        name="Steering_Wheel"
      >
        <torusGeometry args={[0.18, 0.03, 12, 24]} />
        <meshStandardMaterial color="#111827" roughness={0.6} />
      </mesh>

      <mesh position={[0, 1.05, 1.15]} name="Dashboard_Top" castShadow>
        <boxGeometry args={[1.5, 0.12, 0.35]} />
        <meshStandardMaterial color="#24303a" roughness={0.75} />
      </mesh>

      <Wheel position={[-halfWidth + 0.15, 0.38, halfLength - 0.85]} />
      <Wheel position={[halfWidth - 0.15, 0.38, halfLength - 0.85]} />
      <Wheel position={[-halfWidth + 0.15, 0.38, -halfLength + 0.95]} />
      <Wheel position={[halfWidth - 0.15, 0.38, -halfLength + 0.95]} />
    </group>
  );
}
