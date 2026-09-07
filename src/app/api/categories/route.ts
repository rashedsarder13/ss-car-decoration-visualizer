import { NextResponse } from "next/server";
import { getAccessoryCategories } from "@/lib/catalog/products";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
};

export async function GET() {
  const categories = await getAccessoryCategories();
  return NextResponse.json({ categories }, { headers: cacheHeaders });
}
