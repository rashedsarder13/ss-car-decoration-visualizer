import { prisma } from "@/lib/db";
import {
  resolveProductMappings,
  type ResolvedSceneMapping,
} from "@/lib/mappings/resolve";
import { toNumberPrice, type PriceTypeValue } from "@/lib/pricing/estimate";
import type { VehicleConfigJson } from "@/types";
import { getVehicleBySlug } from "@/lib/vehicles/public";

export type PublicProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  priceType: PriceTypeValue;
  images: string[];
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  sortOrder: number;
  mappings: ResolvedSceneMapping[];
};

export type PublicAccessoryCategory = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  sortOrder: number;
  productCount: number;
};

const fallbackCategoryMeta: PublicAccessoryCategory[] = [
  {
    id: "seat-covers",
    name: "Seat Covers",
    slug: "seat-covers",
    image: null,
    sortOrder: 1,
    productCount: 1,
  },
  {
    id: "floor-mats",
    name: "Floor Mats",
    slug: "floor-mats",
    image: null,
    sortOrder: 2,
    productCount: 1,
  },
  {
    id: "steering-covers",
    name: "Steering Covers",
    slug: "steering-covers",
    image: null,
    sortOrder: 3,
    productCount: 1,
  },
];

function buildFallbackProducts(vehicleConfig: VehicleConfigJson): PublicProduct[] {
  const samples: Array<Omit<PublicProduct, "mappings"> & { mappingConfig: unknown }> = [
    {
      id: "premium-black-seat-cover",
      name: "Premium Black Seat Cover",
      slug: "premium-black-seat-cover",
      description: "Representative full-set seat cover preview for sedans and SUVs.",
      price: 8500,
      priceType: "estimate",
      images: ["/images/products/seat-cover-black.svg"],
      categoryId: "seat-covers",
      categoryName: "Seat Covers",
      categorySlug: "seat-covers",
      sortOrder: 1,
      mappingConfig: {
        type: "mesh",
        targetAnchor: "driverSeat",
        asset: "/models/accessories/seat-cover/seat-cover-black-v1.glb",
      },
    },
    {
      id: "all-weather-floor-mat-set",
      name: "All-Weather Floor Mat Set",
      slug: "all-weather-floor-mat-set",
      description: "Front and rear floor mat set for everyday use.",
      price: 3200,
      priceType: "starting_from",
      images: ["/images/products/floor-mats.svg"],
      categoryId: "floor-mats",
      categoryName: "Floor Mats",
      categorySlug: "floor-mats",
      sortOrder: 2,
      mappingConfig: {
        type: "mesh",
        targetAnchor: "frontFloor",
        asset: "/models/accessories/floor-mats/floor-mats-v1.glb",
      },
    },
    {
      id: "leather-steering-cover",
      name: "Leather Steering Cover",
      slug: "leather-steering-cover",
      description: "Stitched leather-style steering cover preview.",
      price: 1500,
      priceType: "fixed",
      images: ["/images/products/steering-cover.svg"],
      categoryId: "steering-covers",
      categoryName: "Steering Covers",
      categorySlug: "steering-covers",
      sortOrder: 3,
      mappingConfig: {
        type: "mesh",
        targetAnchor: "steering",
        asset: "/models/accessories/steering-cover/steering-cover-v1.glb",
      },
    },
  ];

  return samples.map((sample) => {
    const { mappingConfig, ...product } = sample;
    return {
      ...product,
      mappings: resolveProductMappings({
        productId: product.id,
        productName: product.name,
        categorySlug: product.categorySlug,
        vehicleConfig,
        mappingConfig,
      }),
    };
  });
}

export async function getAccessoryCategories(): Promise<PublicAccessoryCategory[]> {
  try {
    const categories = await prisma.accessoryCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        sortOrder: true,
        _count: { select: { products: { where: { isActive: true } } } },
      },
    });

    if (categories.length === 0) {
      return fallbackCategoryMeta;
    }

    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      image: category.image,
      sortOrder: category.sortOrder,
      productCount: category._count.products,
    }));
  } catch {
    return fallbackCategoryMeta;
  }
}

export async function getProductsForVehicle(
  vehicleSlug: string,
): Promise<PublicProduct[]> {
  const vehicle = await getVehicleBySlug(vehicleSlug);
  if (!vehicle) return [];

  try {
    const rows = await prisma.product.findMany({
      where: {
        isActive: true,
        vehicleCategories: { some: { slug: vehicleSlug, isActive: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        priceType: true,
        images: true,
        sortOrder: true,
        mappingConfig: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
        mappings: {
          where: { vehicleCategory: { slug: vehicleSlug } },
          select: {
            targetAnchor: true,
            assetUrl: true,
            transformJson: true,
            materialJson: true,
          },
        },
      },
    });

    if (rows.length === 0) {
      return buildFallbackProducts(vehicle.config);
    }

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      price: toNumberPrice(row.price),
      priceType: row.priceType as PriceTypeValue,
      images: row.images,
      categoryId: row.category.id,
      categoryName: row.category.name,
      categorySlug: row.category.slug,
      sortOrder: row.sortOrder,
      mappings: resolveProductMappings({
        productId: row.id,
        productName: row.name,
        categorySlug: row.category.slug,
        vehicleConfig: vehicle.config,
        mappingConfig: row.mappingConfig,
        dbMappings: row.mappings,
      }),
    }));
  } catch {
    return buildFallbackProducts(vehicle.config);
  }
}

export async function getProductById(
  id: string,
  vehicleSlug?: string,
): Promise<PublicProduct | null> {
  try {
    const row = await prisma.product.findFirst({
      where: { id, isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        priceType: true,
        images: true,
        sortOrder: true,
        mappingConfig: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
        mappings: {
          where: vehicleSlug
            ? { vehicleCategory: { slug: vehicleSlug } }
            : undefined,
          select: {
            targetAnchor: true,
            assetUrl: true,
            transformJson: true,
            materialJson: true,
          },
        },
        vehicleCategories: {
          where: { isActive: true },
          select: { slug: true, configJson: true },
          take: 1,
        },
      },
    });

    if (!row) return null;

    const vehicle =
      (vehicleSlug ? await getVehicleBySlug(vehicleSlug) : null) ??
      (row.vehicleCategories[0]
        ? await getVehicleBySlug(row.vehicleCategories[0].slug)
        : null);

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      price: toNumberPrice(row.price),
      priceType: row.priceType as PriceTypeValue,
      images: row.images,
      categoryId: row.category.id,
      categoryName: row.category.name,
      categorySlug: row.category.slug,
      sortOrder: row.sortOrder,
      mappings: resolveProductMappings({
        productId: row.id,
        productName: row.name,
        categorySlug: row.category.slug,
        vehicleConfig: vehicle?.config ?? {},
        mappingConfig: row.mappingConfig,
        dbMappings: row.mappings,
      }),
    };
  } catch {
    return null;
  }
}
