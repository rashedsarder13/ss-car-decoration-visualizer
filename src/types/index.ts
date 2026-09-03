export type VehicleConfigJson = {
  cameraPresets?: Record<
    string,
    {
      position: [number, number, number];
      target: [number, number, number];
    }
  >;
  anchors?: Record<string, string>;
};

export type ProductMappingConfig = {
  type?: "mesh" | "material";
  targetAnchor?: string;
  asset?: string;
  transform?: {
    position?: [number, number, number];
    rotation?: [number, number, number];
    scale?: [number, number, number];
  };
  materialOverrides?: Record<string, string>;
};
