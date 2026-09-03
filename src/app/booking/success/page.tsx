import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { getShopInfo } from "@/lib/shop/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Confirmed",
  description: "Your installation appointment confirmation details.",
};

export default async function BookingSuccessPage() {
  const shop = await getShopInfo();
  return (
    <PlaceholderPage
      shop={shop}
      title="Your Installation Appointment Is Confirmed"
      description="Confirmation details and map links will be implemented with the booking flow."
    />
  );
}
