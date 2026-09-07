import { NextResponse } from "next/server";
import { getProductsForVehicle } from "@/lib/catalog/products";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const vehicle = searchParams.get("vehicle")?.trim();

  if (!vehicle) {
    return NextResponse.json(
      { error: "Query parameter `vehicle` is required." },
      { status: 400 },
    );
  }

  const products = await getProductsForVehicle(vehicle);
  return NextResponse.json({ products }, { headers: cacheHeaders });
}
