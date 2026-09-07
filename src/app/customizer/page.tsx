import type { Metadata } from "next";
import { CustomizerWorkspace } from "@/components/customizer/customizer-workspace";
import { PublicShell } from "@/components/layout/site-shell";
import { getShopInfo } from "@/lib/shop/settings";
import { getActiveVehicles } from "@/lib/vehicles/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customizer",
  description:
    "Choose your car type and preview accessories on a representative 3D vehicle.",
};

export default async function CustomizerPage() {
  const [shop, vehicles] = await Promise.all([
    getShopInfo(),
    getActiveVehicles(),
  ]);

  return (
    <PublicShell shop={shop}>
      <CustomizerWorkspace vehicles={vehicles} shop={shop} />
    </PublicShell>
  );
}
