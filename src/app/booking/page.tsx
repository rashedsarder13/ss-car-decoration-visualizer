import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { getShopInfo } from "@/lib/shop/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Installation",
  description:
    "Choose an available date and time to book your car accessories installation.",
};

export default async function BookingPage() {
  const shop = await getShopInfo();
  return (
    <PlaceholderPage
      shop={shop}
      title="Book Installation"
      description="Appointment calendar and slot booking will be implemented in Phase 6."
    />
  );
}
