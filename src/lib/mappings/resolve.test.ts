import { describe, expect, it } from "vitest";
import {
  parseMappingConfig,
  resolveProductMappings,
} from "@/lib/mappings/resolve";

describe("mapping resolver", () => {
  it("ignores malformed mapping config", () => {
    expect(parseMappingConfig({ type: "nope" })).toEqual({});
  });

  it("resolves anchors from vehicle config", () => {
    const mappings = resolveProductMappings({
      productId: "p1",
      productName: "Seat Cover",
      categorySlug: "seat-covers",
      vehicleConfig: {
        anchors: { driverSeat: "Seat_Driver" },
      },
      mappingConfig: {
        type: "mesh",
        targetAnchor: "driverSeat",
        asset: "/models/a.glb",
      },
    });

    expect(mappings).toHaveLength(1);
    expect(mappings[0]?.meshName).toBe("Seat_Driver");
    expect(mappings[0]?.type).toBe("mesh");
    expect(mappings[0]?.assetUrl).toBe("/models/a.glb");
  });

  it("prefers db mappings when present", () => {
    const mappings = resolveProductMappings({
      productId: "p1",
      productName: "Mats",
      categorySlug: "floor-mats",
      vehicleConfig: { anchors: { frontFloor: "Floor_Front" } },
      mappingConfig: { type: "mesh", targetAnchor: "steering" },
      dbMappings: [
        {
          targetAnchor: "frontFloor",
          assetUrl: "/models/mats.glb",
          transformJson: {
            position: [0, 0.1, 0],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
          },
        },
      ],
    });

    expect(mappings).toHaveLength(1);
    expect(mappings[0]?.targetAnchor).toBe("frontFloor");
    expect(mappings[0]?.meshName).toBe("Floor_Front");
  });
});
