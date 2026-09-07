"use client";

import { createPortal } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Mesh, Object3D } from "three";
import { Color, MeshStandardMaterial } from "three";
import type { ResolvedSceneMapping } from "@/lib/mappings/resolve";

function isMesh(object: Object3D): object is Mesh {
  return (object as Mesh).isMesh === true;
}

function StandInAccessory({ mapping }: { mapping: ResolvedSceneMapping }) {
  const geometry = useMemo(() => {
    const anchor = mapping.targetAnchor.toLowerCase();
    if (anchor.includes("steer")) return "torus" as const;
    if (anchor.includes("floor")) return "plane" as const;
    if (anchor.includes("dash")) return "box-flat" as const;
    return "box" as const;
  }, [mapping.targetAnchor]);

  return (
    <group
      position={mapping.transform.position}
      rotation={mapping.transform.rotation}
      scale={mapping.transform.scale}
    >
      {geometry === "torus" ? (
        <mesh>
          <torusGeometry args={[0.2, 0.035, 12, 28]} />
          <meshStandardMaterial
            color={mapping.previewColor}
            roughness={0.55}
            metalness={0.1}
          />
        </mesh>
      ) : null}
      {geometry === "plane" ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[1.2, 0.9]} />
          <meshStandardMaterial color={mapping.previewColor} roughness={0.95} />
        </mesh>
      ) : null}
      {geometry === "box-flat" ? (
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[1.35, 0.06, 0.32]} />
          <meshStandardMaterial color={mapping.previewColor} roughness={0.7} />
        </mesh>
      ) : null}
      {geometry === "box" ? (
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.58, 0.58, 0.58]} />
          <meshStandardMaterial color={mapping.previewColor} roughness={0.8} />
        </mesh>
      ) : null}
    </group>
  );
}

function GlbAccessory({
  url,
  mapping,
}: {
  url: string;
  mapping: ResolvedSceneMapping;
}) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => scene.clone(true), [scene]);
  return (
    <group
      position={mapping.transform.position}
      rotation={mapping.transform.rotation}
      scale={mapping.transform.scale}
    >
      <primitive object={clone} />
    </group>
  );
}

function MaterialTint({
  root,
  meshName,
  color,
}: {
  root: Object3D;
  meshName: string;
  color: string;
}) {
  useEffect(() => {
    const target = root.getObjectByName(meshName);
    if (!target || !isMesh(target)) return;

    const previous = target.material;
    const next = new MeshStandardMaterial({
      color: new Color(color),
      roughness: 0.75,
    });
    target.material = next;

    return () => {
      target.material = previous;
      next.dispose();
    };
  }, [root, meshName, color]);

  return null;
}

function AnchorPortal({
  root,
  meshName,
  children,
}: {
  root: Object3D;
  meshName: string;
  children: ReactNode;
}) {
  const [anchor, setAnchor] = useState<Object3D | null>(null);

  useLayoutEffect(() => {
    let cancelled = false;
    let frames = 0;

    const find = () => {
      if (cancelled) return;
      const found = root.getObjectByName(meshName) ?? null;
      if (found) {
        setAnchor(found);
        return;
      }
      frames += 1;
      if (frames < 90) {
        requestAnimationFrame(find);
      }
    };

    find();
    return () => {
      cancelled = true;
    };
  }, [root, meshName]);

  if (!anchor) return null;
  return createPortal(children, anchor);
}

function MappedAccessory({
  root,
  mapping,
}: {
  root: Object3D;
  mapping: ResolvedSceneMapping;
}) {
  const [assetReady, setAssetReady] = useState(false);

  useEffect(() => {
    if (!mapping.assetUrl) return;

    let cancelled = false;
    void fetch(mapping.assetUrl, { method: "HEAD" })
      .then((response) => {
        if (!cancelled) setAssetReady(response.ok);
      })
      .catch(() => {
        if (!cancelled) setAssetReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mapping.assetUrl]);

  if (mapping.type === "material") {
    return (
      <MaterialTint
        root={root}
        meshName={mapping.meshName}
        color={mapping.previewColor}
      />
    );
  }

  return (
    <AnchorPortal root={root} meshName={mapping.meshName}>
      {assetReady && mapping.assetUrl ? (
        <Suspense fallback={<StandInAccessory mapping={mapping} />}>
          <GlbAccessory url={mapping.assetUrl} mapping={mapping} />
        </Suspense>
      ) : (
        <StandInAccessory mapping={mapping} />
      )}
    </AnchorPortal>
  );
}

/**
 * Applies configuration-driven product mappings onto the loaded vehicle scene.
 * Placement stays data-driven — no product→mesh hard-coding in UI components.
 */
export function AccessoryMappingLayer({
  root,
  mappings,
}: {
  root: Object3D | null;
  mappings: ResolvedSceneMapping[];
}) {
  if (!root) return null;

  return (
    <>
      {mappings.map((mapping) => (
        <MappedAccessory
          key={`${mapping.productId}-${mapping.meshName}-${mapping.type}`}
          root={root}
          mapping={mapping}
        />
      ))}
    </>
  );
}
