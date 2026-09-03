import type { ShopInfo } from "@/lib/shop/settings";
import { absoluteUrl } from "@/lib/seo/site";

export function buildLocalBusinessJsonLd(shop: ShopInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "AutoPartsStore",
    name: shop.shopName,
    description:
      "Preview car accessories on a generic vehicle and book a professional installation appointment.",
    url: absoluteUrl("/"),
    telephone: shop.phone,
    email: shop.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: shop.address,
    },
    openingHours: shop.openingHours,
    hasMap: shop.mapUrl,
    image: absoluteUrl("/images/gallery/workshop-bay.svg"),
  };
}
