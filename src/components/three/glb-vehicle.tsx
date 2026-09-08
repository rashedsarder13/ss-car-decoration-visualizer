"use client";

import { Center, useGLTF } from "@react-three/drei";
import { useLayoutEffect, useMemo } from "react";
import {
  Box3,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import type { VehicleConfigJson } from "@/types";

const TARGET_LENGTH = 4.6;

const DEFAULT_ANCHOR_OFFSETS: Record<
  string,
  { x: number; y: number; z: number }
> = {
  Seat_Driver: { x: -0.38, y: 0.42, z: 0.12 },
  Seat_Passenger: { x: 0.38, y: 0.42, z: 0.12 },
  Floor_Front: { x: 0, y: 0.06, z: 0.18 },
  Steering_Wheel: { x: -0.32, y: 0.52, z: 0.38 },
  Dashboard_Top: { x: 0, y: 0.58, z: 0.42 },
};

function isMesh(object: Object3D): object is Mesh {
  return (object as Mesh).isMesh === true;
}

function looksLikeGlass(name: string, materialName: string) {
  const haystack = `${name} ${materialName}`.toLowerCase();
  return /glass|window|windshield|windscreen|transparen|lens/.test(haystack);
}

function looksLikeWheelOrRubber(name: string, materialName: string) {
  const haystack = `${name} ${materialName}`.toLowerCase();
  return /wheel|tire|tyre|rubber|rim|brake|caliper/.test(haystack);
}

function looksLikeChrome(name: string, materialName: string) {
  const haystack = `${name} ${materialName}`.toLowerCase();
  return /chrome|metal|steel|alumin|grill|grille|exhaust/.test(haystack);
}

function applyPaint(root: Object3D, paintHex: string) {
  const paint = new Color(paintHex);

  root.traverse((child) => {
    if (!isMesh(child) || !child.material) return;

    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];

    materials.forEach((material) => {
      if (!(material instanceof MeshStandardMaterial)) return;

      const materialName = material.name || "";
      const meshName = child.name || "";

      if (looksLikeGlass(meshName, materialName)) {
        material.transparent = true;
        material.opacity = Math.min(material.opacity, 0.45);
        material.metalness = 0.1;
        material.roughness = 0.05;
        return;
      }

      if (looksLikeWheelOrRubber(meshName, materialName)) return;
      if (looksLikeChrome(meshName, materialName)) {
        material.metalness = Math.max(material.metalness, 0.85);
        material.roughness = Math.min(material.roughness, 0.25);
        return;
      }

      // Prefer body / paint-like materials; fall back to coloring most opaque meshes.
      const isLikelyBody =
        /paint|body|carpaint|car_paint|exterior|shell|hood|door|fender|bumper|trunk|roof/i.test(
          `${meshName} ${materialName}`,
        ) || material.metalness > 0.15;

      if (!isLikelyBody && material.roughness > 0.85) return;

      material.color.copy(paint);
      material.metalness = Math.max(material.metalness, 0.55);
      material.roughness = Math.min(Math.max(material.roughness, 0.18), 0.42);
      material.envMapIntensity = 1.35;
      material.needsUpdate = true;
    });
  });
}

function attachAnchors(
  root: Object3D,
  anchors: VehicleConfigJson["anchors"] | undefined,
) {
  const box = new Box3().setFromObject(root);
  const size = new Vector3();
  const center = new Vector3();
  box.getSize(size);
  box.getCenter(center);

  const half = size.clone().multiplyScalar(0.5);
  const names = new Set(
    Object.values(anchors ?? {}).filter(
      (value): value is string => typeof value === "string" && value.length > 0,
    ),
  );

  // Always ensure the default mapping names exist even if config omits some.
  Object.keys(DEFAULT_ANCHOR_OFFSETS).forEach((name) => names.add(name));

  names.forEach((name) => {
    if (root.getObjectByName(name)) return;

    const offset = DEFAULT_ANCHOR_OFFSETS[name] ?? { x: 0, y: 0.4, z: 0 };
    const anchor = new Object3D();
    anchor.name = name;
    anchor.position.set(
      center.x + offset.x * half.x * 2,
      box.min.y + offset.y * size.y,
      center.z + offset.z * half.z * 2,
    );
    root.add(anchor);
  });
}

function fitVehicle(root: Object3D) {
  const box = new Box3().setFromObject(root);
  const size = new Vector3();
  box.getSize(size);
  const longest = Math.max(size.x, size.y, size.z) || 1;
  const scale = TARGET_LENGTH / longest;
  root.scale.setScalar(scale);

  // Sit on the ground plane after scaling.
  const fitted = new Box3().setFromObject(root);
  root.position.y -= fitted.min.y;
}

export function GlbVehicle({
  url,
  paintColor = "#c8d0da",
  anchors,
}: {
  url: string;
  paintColor?: string;
  anchors?: VehicleConfigJson["anchors"];
}) {
  const { scene } = useGLTF(url);

  const prepared = useMemo(() => {
    const clone = scene.clone(true);
    const wrapper = new Group();
    wrapper.name = "VehicleRoot";
    wrapper.add(clone);
    fitVehicle(wrapper);
    attachAnchors(wrapper, anchors);
    return wrapper;
  }, [scene, anchors]);

  useLayoutEffect(() => {
    applyPaint(prepared, paintColor);
  }, [prepared, paintColor]);

  return (
    <Center disableY>
      <primitive object={prepared} />
    </Center>
  );
}

useGLTF.preload("/models/vehicles/sedan-v1.glb");
