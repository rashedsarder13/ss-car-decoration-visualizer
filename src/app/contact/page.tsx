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
              <dt className="font-medium text-[var(--color-ink)]">Shop</dt>
              <dd className="mt-1 text-[var(--color-ink-muted)]">{shop.shopName}</dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-ink)]">Address</dt>
              <dd className="mt-1 text-[var(--color-ink-muted)]">{shop.address}</dd>
            </div>
            <div>
              <dt className="font-medium text-[var(--color-ink)]">Phone</dt>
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
              <dt className="font-medium text-[var(--color-ink)]">Email</dt>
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
              <dt className="font-medium text-[var(--color-ink)]">Opening hours</dt>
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
              className="rounded-md bg-[var(--color-accent)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
            >
              Open map
            </a>
            <Link
              href="/booking"
              className="rounded-md border border-[var(--color-border)] bg-white px-5 py-3 text-sm font-medium"
            >
              Book Installation
            </Link>
          </div>

          <ul className="mt-10 space-y-2 text-[var(--color-ink-muted)]">
            {shop.services.map((service) => (
              <li key={service}>• {service}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="relative min-h-72 overflow-hidden rounded-lg">
            <Image
              src="/images/gallery/workshop-bay.svg"
              alt={`${shop.shopName} location preview`}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
              unoptimized
            />
          </div>
          <a
            href={shop.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-lg border border-[var(--color-border)] bg-white px-4 py-5 text-sm text-[var(--color-ink-muted)] transition hover:border-[var(--color-accent)]"
          >
            Map link opens in a new tab. Replace `NEXT_PUBLIC_MAP_URL` / shop
            settings with your Google Maps place link.
          </a>
        </div>
      </section>
    </PublicShell>
  );
}
