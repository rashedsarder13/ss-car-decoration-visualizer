import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  PublicShell,
  SectionHeading,
} from "@/components/layout/site-shell";
import { getShopInfo } from "@/lib/shop/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const shop = await getShopInfo();
  return {
    title: "Contact & Location",
    description: `Find ${shop.shopName}, opening hours, phone, and map directions.`,
  };
}

export default async function ContactPage() {
  const shop = await getShopInfo();

  return (
    <PublicShell shop={shop}>
      <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <SectionHeading
            title="Contact & location"
            description="Reach us for installation appointments, fitment questions, and shop visits."
          />
          <dl className="mt-10 space-y-5 text-sm sm:text-base">
            <div>
              <dt className="font-medium text-white">Shop</dt>
              <dd className="mt-1 text-[var(--color-ink-muted)]">{shop.shopName}</dd>
            </div>
            <div>
              <dt className="font-medium text-white">Address</dt>
              <dd className="mt-1 text-[var(--color-ink-muted)]">{shop.address}</dd>
            </div>
            <div>
              <dt className="font-medium text-white">Phone</dt>
              <dd className="mt-1">
                <a
                  href={`tel:${shop.phone}`}
                  className="text-[var(--color-accent)] hover:underline"
                >
                  {shop.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-medium text-white">Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${shop.email}`}
                  className="text-[var(--color-accent)] hover:underline"
                >
                  {shop.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-medium text-white">Opening hours</dt>
              <dd className="mt-1 text-[var(--color-ink-muted)]">
                {shop.openingHours}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={shop.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="magnetic-btn rounded-xl bg-[var(--color-accent)] px-5 py-3 text-sm font-bold text-[#04110c]"
            >
              Open map
            </a>
            <Link
              href="/booking"
              className="magnetic-btn rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white"
            >
              Book Installation
            </Link>
          </div>

          <ul className="mt-10 space-y-2 text-[var(--color-ink-muted)]">
            {shop.services.map((service) => (
              <li key={service} className="border-l-2 border-[var(--color-accent)] pl-3">
                {service}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="relative min-h-80 overflow-hidden rounded-2xl border border-white/10">
            <Image
              src="/images/gallery/workshop-bay.jpg"
              alt={`${shop.shopName} location preview`}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
          <a
            href={shop.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="interactive-card block rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 text-sm text-[var(--color-ink-muted)]"
          >
            Map opens in a new tab. Set your Google Maps place link in shop
            settings when ready.
          </a>
        </div>
      </section>
    </PublicShell>
  );
}
