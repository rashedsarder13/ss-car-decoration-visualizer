"use client";

import {
  Component,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Center, Environment, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import type { Group } from "three";
import type { PublicVehicleCategory } from "@/lib/vehicles/public";
import type { ResolvedSceneMapping } from "@/lib/mappings/resolve";
import { ProceduralVehicle } from "@/components/three/procedural-vehicle";
import { AccessoryMappingLayer } from "@/components/three/accessory-mapping-layer";

export type ViewMode = "exterior" | "interior";

type CameraPreset = {
  position: [number, number, number];
  target: [number, number, number];
};

function defaultPreset(mode: ViewMode): CameraPreset {
  if (mode === "interior") {
    return { position: [0.25, 1.15, 0.9], target: [0, 1, 0] };
  }
  return { position: [4.2, 2.3, 5.2], target: [0, 1, 0] };
}

function resolvePreset(
  vehicle: PublicVehicleCategory,
  mode: ViewMode,
): CameraPreset {
  return vehicle.config.cameraPresets?.[mode] ?? defaultPreset(mode);
}

function GlbVehicle({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return (
    <Center>
      <primitive object={scene.clone()} />
    </Center>
  );
}

function CameraPresetSync({ preset }: { preset: CameraPreset }) {
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    camera.position.set(...preset.position);
    camera.lookAt(...preset.target);
    camera.updateProjectionMatrix();
  }, [camera, preset]);

  return null;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function SceneContents({
  vehicle,
  viewMode,
  useProcedural,
  mappings,
}: {
  vehicle: PublicVehicleCategory;
  viewMode: ViewMode;
  useProcedural: boolean;
  mappings: ResolvedSceneMapping[];
}) {
  const preset = resolvePreset(vehicle, viewMode);
  const [vehicleRoot, setVehicleRoot] = useState<Group | null>(null);
  const reduceMotion = prefersReducedMotion();

  return (
    <>
      <color attach="background" args={["#d9e2ea"]} />
      <ambientLight intensity={0.55} />
      <directionalLight
        castShadow
        intensity={1.15}
        position={[6, 8, 4]}
        shadow-mapSize={[1024, 1024]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8, 48]} />
        <meshStandardMaterial color="#c5d0da" roughness={1} />
      </mesh>

      <group ref={setVehicleRoot}>
        {useProcedural || !vehicle.sceneUrl ? (
          <ProceduralVehicle vehicle={vehicle} />
        ) : (
          <Suspense fallback={<ProceduralVehicle vehicle={vehicle} />}>
            <SceneErrorBoundary
              fallback={<ProceduralVehicle vehicle={vehicle} />}
            >
              <GlbVehicle url={vehicle.sceneUrl} />
            </SceneErrorBoundary>
          </Suspense>
        )}
      </group>

      <AccessoryMappingLayer root={vehicleRoot} mappings={mappings} />

      <Environment preset="city" />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping={!reduceMotion}
        minDistance={viewMode === "interior" ? 0.6 : 3}
        maxDistance={viewMode === "interior" ? 2.4 : 10}
        target={preset.target}
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraPresetSync preset={preset} />
    </>
  );
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canUseWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl"),
    );
  } catch {
    return false;
  }
}

async function probeSceneUrl(url: string | null): Promise<boolean> {
  if (!url) return false;
  try {
    const response = await fetch(url, { method: "HEAD" });
    return response.ok;
  } catch {
    return false;
  }
}

export function VehicleScene({
  vehicle,
  viewMode,
  mappings = [],
}: {
  vehicle: PublicVehicleCategory;
  viewMode: ViewMode;
  mappings?: ResolvedSceneMapping[];
}) {
  const [webglOk] = useState(canUseWebGL);
  const [glbAvailable, setGlbAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void probeSceneUrl(vehicle.sceneUrl).then((ok) => {
      if (!cancelled) setGlbAvailable(ok);
    });
    return () => {
      cancelled = true;
    };
  }, [vehicle.sceneUrl]);

  if (!webglOk) {
    return (
      <VehicleFallback
        vehicle={vehicle}
        mappings={mappings}
        message="3D preview is unavailable on this device. Showing a flat preview instead."
      />
    );
  }

  return (
    <div
      className="relative h-full min-h-[320px] w-full overflow-hidden rounded-lg bg-[#d9e2ea]"
      role="img"
      aria-label={`${vehicle.name} 3D preview. Drag to orbit, scroll to zoom.`}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{
          position: resolvePreset(vehicle, viewMode).position,
          fov: viewMode === "interior" ? 60 : 42,
          near: 0.1,
          far: 100,
        }}
        gl={{ antialias: true, powerPreference: "default" }}
      >
        <SceneContents
          vehicle={vehicle}
          viewMode={viewMode}
          useProcedural={!glbAvailable}
          mappings={mappings}
        />
      </Canvas>
      <p className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-md bg-black/45 px-3 py-2 text-xs text-white/95 sm:text-sm">
        This is a representative visual preview. Final fitment is confirmed by
        our shop.
        {!glbAvailable
          ? " Licensed GLB assets are not installed yet — showing a temporary stand-in model."
          : null}
      </p>
    </div>
  );
}

export function VehicleFallback({
  vehicle,
  message,
  mappings = [],
}: {
  vehicle: PublicVehicleCategory;
  message?: string;
  mappings?: ResolvedSceneMapping[];
}) {
  return (
    <div className="flex h-full min-h-[320px] flex-col justify-end overflow-hidden rounded-lg bg-gradient-to-br from-[#9eb6c9] via-[#c5d3de] to-[#e8eef3] p-5">
      <div className="mb-auto self-center pt-10 text-center">
        <div className="mx-auto h-24 w-48 rounded-[40%] bg-[#4b6a88]" />
        <div className="mx-auto -mt-6 h-16 w-36 rounded-t-2xl bg-[#9ec9e0]" />
        <p className="mt-6 text-lg font-semibold text-[var(--color-ink)]">
          {vehicle.name}
        </p>
        {mappings.length > 0 ? (
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {mappings.map((mapping) => (
              <li
                key={`${mapping.productId}-${mapping.meshName}`}
                className="rounded-md px-2 py-1 text-xs text-white"
                style={{ backgroundColor: mapping.previewColor }}
              >
                {mapping.productName}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="rounded-md bg-white/75 px-3 py-2 text-sm text-[var(--color-ink-muted)]">
        {message ??
          "2D fallback preview. Enable WebGL or add a vehicle GLB for the full showroom."}
      </p>
    </div>
  );
}
