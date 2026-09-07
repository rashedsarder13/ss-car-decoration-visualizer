import { NextResponse } from "next/server";
import { getProductById } from "@/lib/catalog/products";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const vehicle = searchParams.get("vehicle")?.trim();

  const product = await getProductById(id, vehicle);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({ product });
}
