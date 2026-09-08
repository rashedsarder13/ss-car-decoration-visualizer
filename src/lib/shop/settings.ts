import { prisma } from "@/lib/db";

export type ShopInfo = {
  shopName: string;
  phone: string;
  email: string;
  address: string;
  openingHours: string;
  mapUrl: string;
  services: string[];
};

export const defaultShopInfo: ShopInfo = {
  shopName: "Spectra Drive",
  phone: "+8801000000000",
  email: "shop@example.com",
  address: "12 Neon Boulevard, Auto District — replace with your shop address",
  openingHours: "Sat–Thu 9:00 AM – 8:00 PM",
  mapUrl: "https://maps.google.com",
  services: [
    "Seat covers & interior upgrades",
    "Floor mats, steering & dashboard mats",
    "Lighting, audio & camera kits",
    "Professional installation appointments",
  ],
};

function asString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function asStringArray(value: unknown, fallback: string[]) {
  if (!Array.isArray(value)) return fallback;
  const items = value.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );
  return items.length > 0 ? items : fallback;
}

export async function getShopInfo(): Promise<ShopInfo> {
  try {
    const rows = await prisma.shopSetting.findMany({
      where: {
        key: {
          in: [
            "shopName",
            "phone",
            "email",
            "address",
            "openingHours",
            "mapUrl",
            "services",
          ],
        },
      },
    });

    const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));

    return {
      shopName: asString(map.shopName, defaultShopInfo.shopName),
      phone: asString(map.phone, defaultShopInfo.phone),
      email: asString(map.email, defaultShopInfo.email),
      address: asString(map.address, defaultShopInfo.address),
      openingHours: asString(map.openingHours, defaultShopInfo.openingHours),
      mapUrl: asString(map.mapUrl, defaultShopInfo.mapUrl),
      services: asStringArray(map.services, defaultShopInfo.services),
    };
  } catch {
    return defaultShopInfo;
  }
}
