import { z } from "zod";
import type { ProductMappingConfig, VehicleConfigJson } from "@/types";

const vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

const transformSchema = z.object({
  position: vec3Schema.optional(),
  rotation: vec3Schema.optional(),
  scale: vec3Schema.optional(),
});

export const productMappingConfigSchema = z.object({
  type: z.enum(["mesh", "material"]).optional(),
  targetAnchor: z.string().optional(),
  asset: z.string().optional(),
  transform: transformSchema.optional(),
  materialOverrides: z.record(z.string(), z.string()).optional(),
});

export const productMappingRecordSchema = z.object({
  targetAnchor: z.string().min(1),
  assetUrl: z.string().nullable().optional(),
  transformJson: z.unknown().optional(),
  materialJson: z.unknown().optional(),
});

export type ResolvedSceneMapping = {
  productId: string;
  productName: string;
  categorySlug: string;
  type: "mesh" | "material";
  targetAnchor: string;
  meshName: string;
  assetUrl: string | null;
  transform: {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
  };
  previewColor: string;
};

const defaultTransform = {
  position: [0, 0, 0] as [number, number, number],
  rotation: [0, 0, 0] as [number, number, number],
  scale: [1, 1, 1] as [number, number, number],
};

export function parseMappingConfig(value: unknown): ProductMappingConfig {
  const parsed = productMappingConfigSchema.safeParse(value);
  return parsed.success ? parsed.data : {};
}

function parseTransform(value: unknown) {
  const parsed = transformSchema.safeParse(value);
  if (!parsed.success) return defaultTransform;
  return {
    position: parsed.data.position ?? defaultTransform.position,
    rotation: parsed.data.rotation ?? defaultTransform.rotation,
    scale: parsed.data.scale ?? defaultTransform.scale,
  };
}

/** Stable accent color so selection feedback does not depend on texture assets. */
export function previewColorForProduct(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue} 48% 42%)`;
}

export function resolveMeshName(
  targetAnchor: string,
  vehicleConfig: VehicleConfigJson,
): string {
  return vehicleConfig.anchors?.[targetAnchor] ?? targetAnchor;
}

export function resolveProductMappings(input: {
  productId: string;
  productName: string;
  categorySlug: string;
  vehicleConfig: VehicleConfigJson;
  mappingConfig?: unknown;
  dbMappings?: Array<{
    targetAnchor: string;
    assetUrl: string | null;
    transformJson: unknown;
    materialJson?: unknown;
  }>;
}): ResolvedSceneMapping[] {
  const fromDb = (input.dbMappings ?? [])
    .map((row) => {
      const parsed = productMappingRecordSchema.safeParse(row);
      if (!parsed.success) return null;
      const materialHint = parseMappingConfig(row.materialJson);
      return {
        productId: input.productId,
        productName: input.productName,
        categorySlug: input.categorySlug,
        type: (materialHint.type ?? "mesh") as "mesh" | "material",
        targetAnchor: parsed.data.targetAnchor,
        meshName: resolveMeshName(parsed.data.targetAnchor, input.vehicleConfig),
        assetUrl: parsed.data.assetUrl ?? null,
        transform: parseTransform(parsed.data.transformJson),
        previewColor: previewColorForProduct(input.productId),
      } satisfies ResolvedSceneMapping;
    })
    .filter((item): item is ResolvedSceneMapping => item !== null);

  if (fromDb.length > 0) return fromDb;

  const config = parseMappingConfig(input.mappingConfig);
  if (!config.targetAnchor) return [];

  return [
    {
      productId: input.productId,
      productName: input.productName,
      categorySlug: input.categorySlug,
      type: config.type ?? "mesh",
      targetAnchor: config.targetAnchor,
      meshName: resolveMeshName(config.targetAnchor, input.vehicleConfig),
      assetUrl: config.asset ?? null,
      transform: {
        position: config.transform?.position ?? defaultTransform.position,
        rotation: config.transform?.rotation ?? defaultTransform.rotation,
        scale: config.transform?.scale ?? defaultTransform.scale,
      },
      previewColor: previewColorForProduct(input.productId),
    },
  ];
}
