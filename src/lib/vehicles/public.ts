import { prisma } from "@/lib/db";
import {
  hasInteriorPreset,
  parseVehicleConfig,
} from "@/lib/vehicles/config";
import type { VehicleConfigJson } from "@/types";

export type PublicVehicleCategory = {
  id: string;
  name: string;
  slug: string;
  sceneUrl: string | null;
  config: VehicleConfigJson;
  supportsInterior: boolean;
  sortOrder: number;
};

const fallbackVehicles: PublicVehicleCategory[] = [
  {
    id: "sedan",
    name: "Sedan",
    slug: "sedan",
    sceneUrl: "/models/vehicles/sedan-v1.glb",
    config: {
      cameraPresets: {
        exterior: { position: [4, 2.2, 5], target: [0, 1, 0] },
        interior: { position: [0.2, 1.1, 0.8], target: [0, 1, 0] },
      },
      anchors: {
        driverSeat: "Seat_Driver",
        passengerSeat: "Seat_Passenger",
        frontFloor: "Floor_Front",
        steering: "Steering_Wheel",
        dashboard: "Dashboard_Top",
      },
    },
    supportsInterior: true,
    sortOrder: 1,
  },
  {
    id: "suv",
    name: "SUV",
    slug: "suv",
    sceneUrl: "/models/vehicles/suv-v1.glb",
    config: {
      cameraPresets: {
        exterior: { position: [4.5, 2.4, 5.5], target: [0, 1.1, 0] },
        interior: { position: [0.2, 1.2, 0.9], target: [0, 1.1, 0] },
      },
      anchors: {
        driverSeat: "Seat_Driver",
        passengerSeat: "Seat_Passenger",
        frontFloor: "Floor_Front",
        steering: "Steering_Wheel",
        dashboard: "Dashboard_Top",
      },
    },
    supportsInterior: true,
    sortOrder: 2,
  },
  {
    id: "mpv-microbus",
    name: "MPV / Microbus",
    slug: "mpv-microbus",
    sceneUrl: "/models/vehicles/mpv-v1.glb",
    config: {
      cameraPresets: {
        exterior: { position: [5, 2.5, 6], target: [0, 1.2, 0] },
        interior: { position: [0.2, 1.3, 1], target: [0, 1.2, 0] },
      },
      anchors: {
        driverSeat: "Seat_Driver",
        passengerSeat: "Seat_Passenger",
        frontFloor: "Floor_Front",
        steering: "Steering_Wheel",
        dashboard: "Dashboard_Top",
      },
    },
    supportsInterior: true,
    sortOrder: 3,
  },
  {
    id: "large-suv",
    name: "Large SUV",
    slug: "large-suv",
    sceneUrl: "/models/vehicles/large-suv-v1.glb",
    config: {
      cameraPresets: {
        exterior: { position: [5.2, 2.8, 6.2], target: [0, 1.3, 0] },
      },
      anchors: {
        driverSeat: "Seat_Driver",
        frontFloor: "Floor_Front",
        steering: "Steering_Wheel",
        dashboard: "Dashboard_Top",
      },
    },
    supportsInterior: false,
    sortOrder: 4,
  },
  {
    id: "pickup",
    name: "Pickup",
    slug: "pickup",
    sceneUrl: "/models/vehicles/pickup-v1.glb",
    config: {
      cameraPresets: {
        exterior: { position: [5, 2.6, 6], target: [0, 1.2, 0] },
      },
      anchors: {
        driverSeat: "Seat_Driver",
        frontFloor: "Floor_Front",
        steering: "Steering_Wheel",
        dashboard: "Dashboard_Top",
      },
    },
    supportsInterior: false,
    sortOrder: 5,
  },
];

function mapVehicle(row: {
  id: string;
  name: string;
  slug: string;
  sceneUrl: string | null;
  configJson: unknown;
  sortOrder: number;
}): PublicVehicleCategory {
  const config = parseVehicleConfig(row.configJson);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sceneUrl: row.sceneUrl,
    config,
    supportsInterior: hasInteriorPreset(config),
    sortOrder: row.sortOrder,
  };
}

export async function getActiveVehicles(): Promise<PublicVehicleCategory[]> {
  try {
    const rows = await prisma.vehicleCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        sceneUrl: true,
        configJson: true,
        sortOrder: true,
      },
    });

    if (rows.length === 0) return fallbackVehicles;
    return rows.map(mapVehicle);
  } catch {
    return fallbackVehicles;
  }
}

export async function getVehicleBySlug(
  slug: string,
): Promise<PublicVehicleCategory | null> {
  try {
    const row = await prisma.vehicleCategory.findFirst({
      where: { slug, isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        sceneUrl: true,
        configJson: true,
        sortOrder: true,
      },
    });
    if (row) return mapVehicle(row);
  } catch {
    // fall through to in-memory fallback
  }

  return fallbackVehicles.find((vehicle) => vehicle.slug === slug) ?? null;
}
