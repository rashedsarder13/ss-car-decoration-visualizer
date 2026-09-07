import { z } from "zod";
import type { VehicleConfigJson } from "@/types";

export const vehicleConfigSchema = z.object({
  cameraPresets: z
    .record(
      z.string(),
      z.object({
        position: z.tuple([z.number(), z.number(), z.number()]),
        target: z.tuple([z.number(), z.number(), z.number()]),
      }),
    )
    .optional(),
  anchors: z.record(z.string(), z.string()).optional(),
});

export function parseVehicleConfig(value: unknown): VehicleConfigJson {
  const parsed = vehicleConfigSchema.safeParse(value);
  return parsed.success ? parsed.data : {};
}

export function hasInteriorPreset(config: VehicleConfigJson): boolean {
  return Boolean(config.cameraPresets?.interior);
}
