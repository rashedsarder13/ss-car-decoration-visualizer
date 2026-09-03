import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { getShopInfo } from "@/lib/shop/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customizer",
  description:
    "Select your vehicle type and preview car accessories before booking installation.",
};

export default async function CustomizerPage() {
  const shop = await getShopInfo();
  return (
    <PlaceholderPage
      shop={shop}
      title="Customizer"
      description="Vehicle selection and 3D accessory mapping will be implemented in Phases 3–4."
    />
  );
}
