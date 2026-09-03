import type { Metadata } from "next";
import { HomePageContent } from "@/components/home/home-page-content";
import { getGalleryImages, getPopularCategories } from "@/lib/catalog/public";
import { buildLocalBusinessJsonLd } from "@/lib/seo/json-ld";
import { getShopInfo } from "@/lib/shop/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const shop = await getShopInfo();
  return {
    title: `${shop.shopName} | Customize & Book Installation`,
    description: `Preview car accessories, review an estimate, and book installation at ${shop.shopName}.`,
    openGraph: {
      title: shop.shopName,
      description:
        "Customize your car accessories before you visit and book a professional installation.",
      url: "/",
      images: [{ url: "/images/hero-showroom.svg" }],
    },
  };
}

export default async function HomePage() {
  const [shop, categories, gallery] = await Promise.all([
    getShopInfo(),
    getPopularCategories(6),
    getGalleryImages(4),
  ]);

  const jsonLd = buildLocalBusinessJsonLd(shop);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePageContent shop={shop} categories={categories} gallery={gallery} />
    </>
  );
}
