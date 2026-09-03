import type { Metadata } from "next";
import {
  GalleryGrid,
  PublicShell,
  SectionHeading,
} from "@/components/layout/site-shell";
import { getGalleryImages } from "@/lib/catalog/public";
import { getShopInfo } from "@/lib/shop/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const shop = await getShopInfo();
  return {
    title: "Gallery",
    description: `Photos from ${shop.shopName} — installs, interiors, and workshop views.`,
  };
}

export default async function GalleryPage() {
  const [shop, images] = await Promise.all([getShopInfo(), getGalleryImages()]);

  return (
    <PublicShell shop={shop}>
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <SectionHeading
          title="Gallery"
          description="A look at our shop floor and accessory installations. Replace these placeholders with your real work photos when ready."
        />
        <div className="mt-10">
          <GalleryGrid images={images} />
        </div>
      </section>
    </PublicShell>
  );
}
