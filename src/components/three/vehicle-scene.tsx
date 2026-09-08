"use client";

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ContactShadows,
  Environment,
  OrbitControls,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import type { PublicVehicleCategory } from "@/lib/vehicles/public";
import type { ResolvedSceneMapping } from "@/lib/mappings/resolve";
import { ProceduralVehicle } from "@/components/three/procedural-vehicle";
import { AccessoryMappingLayer } from "@/components/three/accessory-mapping-layer";
import { GlbVehicle } from "@/components/three/glb-vehicle";

export type ViewMode = "exterior" | "interior";

type CameraPreset = {
  position: [number, number, number];
  target: [number, number, number];
};

function defaultPreset(mode: ViewMode): CameraPreset {
  if (mode === "interior") {
    return { position: [0.35, 1.2, 1.05], target: [0, 1.05, 0] };
  }
  return { position: [4.8, 2.1, 5.4], target: [0, 0.85, 0] };
}

function resolvePreset(
  vehicle: PublicVehicleCategory,
  mode: ViewMode,
): CameraPreset {
  return vehicle.config.cameraPresets?.[mode] ?? defaultPreset(mode);
}

function CameraPresetSync({
  preset,
  viewMode,
}: {
  preset: CameraPreset;
  viewMode: ViewMode;
}) {
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    camera.position.set(...preset.position);
    camera.lookAt(...preset.target);
    camera.updateProjectionMatrix();
  }, [camera, preset, viewMode]);

  return null;
}

function ShowroomFloor() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial
          color="#0a101c"
          metalness={0.75}
          roughness={0.28}
          envMapIntensity={1.2}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[2.4, 3.05, 64]} />
        <meshStandardMaterial
          color="#19e6b0"
          emissive="#0d8f6c"
          emissiveIntensity={0.45}
          transparent
          opacity={0.55}
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>
      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.65}
        scale={12}
        blur={2.4}
        far={6}
        color="#000000"
      />
    </>
  );
}

function IdleSpin({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!enabled || !ref.current) return;
    ref.current.rotation.y += delta * 0.18;
  });

  return <group ref={ref}>{children}</group>;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { children: ReactNode }) {
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false });
    }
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
  paintColor,
  autoRotate,
}: {
  vehicle: PublicVehicleCategory;
  viewMode: ViewMode;
  useProcedural: boolean;
  mappings: ResolvedSceneMapping[];
  paintColor: string;
  autoRotate: boolean;
}) {
  const preset = resolvePreset(vehicle, viewMode);
  const [vehicleRoot, setVehicleRoot] = useState<Group | null>(null);
  const [userOrbiting, setUserOrbiting] = useState(false);
  const reduceMotion = prefersReducedMotion();
  const anchorsKey = useMemo(
    () => JSON.stringify(vehicle.config.anchors ?? {}),
    [vehicle.config.anchors],
  );
  const anchors = useMemo(
    () => vehicle.config.anchors,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [anchorsKey],
  );

  return (
    <>
      <color attach="background" args={["#05070c"]} />
      <fog attach="fog" args={["#05070c", 10, 26]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        castShadow
        intensity={1.55}
        position={[5.5, 8, 3.5]}
        shadow-mapSize={[2048, 2048]}
        color="#fff4e8"
      />
      <pointLight position={[-4, 3, -2]} intensity={1.1} color="#19e6b0" />
      <pointLight position={[3.5, 2.2, 4]} intensity={0.85} color="#ff5a1f" />
      <spotLight
        position={[0, 7, 0]}
        angle={0.55}
        penumbra={0.6}
        intensity={1.4}
        color="#dce9ff"
        castShadow
      />

      <ShowroomFloor />

      <IdleSpin
        enabled={
          autoRotate &&
          viewMode === "exterior" &&
          !reduceMotion &&
          !userOrbiting
        }
      >
        <group ref={setVehicleRoot}>
          {useProcedural || !vehicle.sceneUrl ? (
            <ProceduralVehicle vehicle={vehicle} />
          ) : (
            <Suspense fallback={<ProceduralVehicle vehicle={vehicle} />}>
              <SceneErrorBoundary
                fallback={<ProceduralVehicle vehicle={vehicle} />}
              >
                <GlbVehicle
                  url={vehicle.sceneUrl}
                  paintColor={paintColor}
                  anchors={anchors}
                />
              </SceneErrorBoundary>
            </Suspense>
          )}
        </group>
      </IdleSpin>

      <AccessoryMappingLayer root={vehicleRoot} mappings={mappings} />

      <Environment preset="city" />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping={!reduceMotion}
        autoRotate={false}
        minDistance={viewMode === "interior" ? 0.55 : 2.8}
        maxDistance={viewMode === "interior" ? 2.6 : 11}
        target={preset.target}
        maxPolarAngle={Math.PI * 0.49}
        onStart={() => setUserOrbiting(true)}
        onEnd={() => setUserOrbiting(false)}
      />
      <CameraPresetSync preset={preset} viewMode={viewMode} />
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

export const PAINT_SWATCHES = [
  { id: "silver", label: "Silver", hex: "#c8d0da" },
  { id: "midnight", label: "Midnight", hex: "#1a2332" },
  { id: "racing", label: "Racing Red", hex: "#c81e1e" },
  { id: "volt", label: "Volt", hex: "#19e6b0" },
  { id: "signal", label: "Signal", hex: "#ff5a1f" },
  { id: "ocean", label: "Ocean", hex: "#1f6feb" },
  { id: "pearl", label: "Pearl", hex: "#f2f5f8" },
  { id: "gold", label: "Gold", hex: "#d4a017" },
] as const;

export function VehicleScene({
  vehicle,
  viewMode,
  mappings = [],
  paintColor = "#c8d0da",
  autoRotate = true,
}: {
  vehicle: PublicVehicleCategory;
  viewMode: ViewMode;
  mappings?: ResolvedSceneMapping[];
  paintColor?: string;
  autoRotate?: boolean;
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
      className="relative h-full min-h-[320px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#05070c] shadow-[0_0_0_1px_rgba(25,230,176,0.12),0_24px_80px_rgba(0,0,0,0.45)]"
      role="img"
      aria-label={`${vehicle.name} 3D preview. Drag to orbit, scroll to zoom.`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(25,230,176,0.14),transparent_45%),radial-gradient(ellipse_at_80%_10%,rgba(255,90,31,0.12),transparent_40%)]" />
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{
          position: resolvePreset(vehicle, viewMode).position,
          fov: viewMode === "interior" ? 58 : 40,
          near: 0.1,
          far: 100,
        }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <SceneContents
          vehicle={vehicle}
          viewMode={viewMode}
          useProcedural={!glbAvailable}
          mappings={mappings}
          paintColor={paintColor}
          autoRotate={autoRotate}
        />
      </Canvas>
      <p className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg border border-white/10 bg-black/55 px-3 py-2 text-xs text-white/90 backdrop-blur-md sm:text-sm">
        Live 3D preview · representative fitment · final install confirmed in shop
        {!glbAvailable ? " · loading stand-in geometry" : null}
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
    <div className="flex h-full min-h-[320px] flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#10182a] via-[#0a1220] to-[#05070c] p-5">
      <div className="mb-auto self-center pt-10 text-center">
        <div className="mx-auto h-24 w-48 rounded-[40%] bg-[#19e6b0]/30" />
        <div className="mx-auto -mt-6 h-16 w-36 rounded-t-2xl bg-[#ff5a1f]/35" />
        <p className="mt-6 text-lg font-semibold text-white">{vehicle.name}</p>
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
      <p className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70">
        {message ??
          "2D fallback preview. Enable WebGL or add a vehicle GLB for the full showroom."}
      </p>
    </div>
  );
}
