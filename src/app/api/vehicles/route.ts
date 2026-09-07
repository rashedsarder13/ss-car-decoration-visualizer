import { NextResponse } from "next/server";
import { getActiveVehicles } from "@/lib/vehicles/public";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

export async function GET() {
  const vehicles = await getActiveVehicles();
  return NextResponse.json({ vehicles }, { headers: cacheHeaders });
}
