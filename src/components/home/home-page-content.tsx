import Image from "next/image";
import Link from "next/link";
import type { PublicCategory, PublicGalleryImage } from "@/lib/catalog/public";
import type { ShopInfo } from "@/lib/shop/settings";
import {
  GalleryGrid,
  PublicShell,
  SectionHeading,
} from "@/components/layout/site-shell";

const steps = [
  {
    title: "Select Vehicle",
    description: "Pick a generic car type that matches your vehicle category.",
  },
  {
    title: "Customize",
    description: "Browse accessories and preview your setup visually.",
  },
  {
    title: "Book Installation",
    description: "Choose a date and time within our shop booking window.",
  },
];

export function HomePageContent({
  shop,
  categories,
  gallery,
}: {
  shop: ShopInfo;
  categories: PublicCategory[];
  gallery: PublicGalleryImage[];
}) {
  return (
    <PublicShell shop={shop} transparentHeader>
      <section className="relative isolate min-h-[100svh] overflow-hidden text-white">
        <Image
          src="/images/hero-showroom.svg"
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/25" />
        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:justify-center sm:pb-24">
          <div className="max-w-xl animate-fade-up">
            <p className="text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              {shop.shopName}
            </p>
            <h1 className="mt-5 text-2xl font-medium tracking-tight text-white/95 sm:text-3xl">
              Customize Your Car Before You Visit
            </h1>
            <p className="mt-4 max-w-md text-base text-white/75 sm:text-lg">
              Preview accessories on a representative vehicle, review an
              estimate, and reserve installation with us.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/customizer"
                className="rounded-md bg-[var(--color-accent)] px-5 py-3 text-sm font-medium text-white transition hover:bg-[var(--color-accent-hover)]"
              >
                Start Customizing
              </Link>
              <Link
                href="/booking"
                className="rounded-md border border-white/35 bg-white/10 px-5 py-3 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20"
              >
                Book Installation
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20">
        <SectionHeading
          title="How it works"
          description="Three clear steps from first visit to a booked installation appointment."
        />
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="animate-rise border-t border-[var(--color-border)] pt-5"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <p className="text-sm font-medium text-[var(--color-accent)]">
                Step {index + 1}
              </p>
              <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-[var(--color-ink-muted)]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-[var(--color-border)] bg-white/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20">
          <SectionHeading
            title="Popular accessory categories"
            description="Start with the upgrades customers request most often."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/customizer?category=${category.slug}`}
                className="group flex items-center justify-between border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-5 transition hover:border-[var(--color-accent)] hover:bg-white"
              >
                <span className="font-medium">{category.name}</span>
                <span className="text-sm text-[var(--color-ink-muted)] transition group-hover:text-[var(--color-accent)]">
                  Browse
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            title="Shop gallery"
            description="A look at our workspace and finished accessory installs."
          />
          <Link
            href="/gallery"
            className="text-sm font-medium text-[var(--color-accent)] hover:underline"
          >
            View full gallery
          </Link>
        </div>
        <div className="mt-10">
          <GalleryGrid images={gallery} />
        </div>
      </section>

      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface-muted)]/70">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading
              title="Visit the shop"
              description="Bring your vehicle for fitting and installation. Final fitment and pricing are confirmed in person."
            />
            <ul className="mt-8 space-y-3 text-[var(--color-ink-muted)]">
              {shop.services.map((service) => (
                <li key={service} className="border-l-2 border-[var(--color-accent)] pl-3">
                  {service}
                </li>
              ))}
            </ul>
            <div className="mt-8 space-y-2 text-sm">
              <p>
                <span className="font-medium text-[var(--color-ink)]">Address:</span>{" "}
                {shop.address}
              </p>
              <p>
                <span className="font-medium text-[var(--color-ink)]">Phone:</span>{" "}
                <a href={`tel:${shop.phone}`} className="hover:underline">
                  {shop.phone}
                </a>
              </p>
              <p>
                <span className="font-medium text-[var(--color-ink)]">Hours:</span>{" "}
                {shop.openingHours}
              </p>
            </div>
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
                href="/contact"
                className="rounded-md border border-[var(--color-border)] bg-white px-5 py-3 text-sm font-medium"
              >
                Contact details
              </Link>
            </div>
          </div>
          <div className="relative min-h-72 overflow-hidden rounded-lg">
            <Image
              src="/images/gallery/workshop-bay.svg"
              alt={`${shop.shopName} workshop`}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
              unoptimized
            />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
