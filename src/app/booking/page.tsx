import type { Metadata } from "next";
import { BookingForm } from "@/components/booking/booking-form";
import { PublicShell } from "@/components/layout/site-shell";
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
    <PublicShell shop={shop}>
      <BookingForm shop={shop} />
    </PublicShell>
  );
}
