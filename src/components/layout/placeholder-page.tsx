import {
  PublicShell,
  SectionHeading,
} from "@/components/layout/site-shell";
import type { ShopInfo } from "@/lib/shop/settings";

export function PlaceholderPage({
  shop,
  title,
  description,
}: {
  shop: ShopInfo;
  title: string;
  description: string;
}) {
  return (
    <PublicShell shop={shop}>
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <SectionHeading title={title} description={description} />
      </section>
    </PublicShell>
  );
}
