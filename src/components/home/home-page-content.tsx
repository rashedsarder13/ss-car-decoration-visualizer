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
    title: "Pick your car type",
    description: "Sedan, SUV, MPV, or pickup — load a real 3D vehicle into the showroom.",
    accent: "var(--color-accent)",
  },
  {
    title: "Style in live 3D",
    description: "Orbit, zoom, swap paint, and preview accessories with cinematic lighting.",
    accent: "var(--color-electric)",
  },
  {
    title: "Book the install",
    description: "Grab an estimate PDF and reserve a fitting slot at the shop.",
    accent: "var(--color-signal)",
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
          src="/images/hero-showroom.jpg"
          alt=""
          fill
          priority
          className="object-cover scale-105 animate-drift"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(5,7,12,0.92)_8%,rgba(5,7,12,0.55)_48%,rgba(5,7,12,0.25)_100%)]" />
        <div className="absolute inset-0 grid-noise opacity-40" />
        <div className="pointer-events-none absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-[var(--color-signal)]/20 blur-3xl" />

        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:justify-center sm:pb-24">
          <div className="max-w-2xl animate-fade-up">
            <p className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
              {shop.shopName}
            </p>
            <h1 className="mt-5 max-w-xl text-2xl font-medium tracking-tight text-white/90 sm:text-3xl md:text-4xl">
              Customize your ride in a{" "}
              <span className="text-gradient">living 3D showroom</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-white/70 sm:text-lg">
              Real vehicle models. Instant accessory previews. Smooth controls.
              Book installation when the look feels right.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/customizer"
                className="magnetic-btn relative inline-flex items-center justify-center rounded-xl bg-[var(--color-accent)] px-6 py-3.5 text-sm font-bold text-[#04110c]"
              >
                <span className="absolute inset-0 rounded-xl animate-pulse-ring border border-[var(--color-accent)]" />
                Enter Visualizer
              </Link>
              <Link
                href="/booking"
                className="magnetic-btn inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur"
              >
                Book Installation
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20 md:py-28">
        <SectionHeading
          title="How the experience flows"
          description="Three cinematic steps from curiosity to a booked bay."
        />
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="interactive-card animate-rise glass-panel rounded-2xl p-6"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <p
                className="text-sm font-semibold uppercase tracking-[0.2em]"
                style={{ color: step.accent }}
              >
                0{index + 1}
              </p>
              <h3 className="mt-4 text-2xl font-bold text-white">{step.title}</h3>
              <p className="mt-3 text-[var(--color-ink-muted)]">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-white/10 bg-[var(--color-surface)]/60">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 md:py-24">
          <SectionHeading
            title="Build around what you love"
            description="Jump straight into popular accessory categories."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/customizer?category=${category.slug}`}
                className="interactive-card group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-5 py-5"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <span className="font-semibold text-white">{category.name}</span>
                <span className="text-sm text-[var(--color-ink-muted)] transition group-hover:text-[var(--color-accent)]">
                  Explore →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            title="Shop energy"
            description="Real cars, real finishes, real workshop atmosphere."
          />
          <Link
            href="/gallery"
            className="text-sm font-semibold text-[var(--color-accent)] hover:underline"
          >
            View full gallery
          </Link>
        </div>
        <div className="mt-10">
          <GalleryGrid images={gallery} />
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-20 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          <div>
            <SectionHeading
              title="Visit the bay"
              description="Bring your vehicle for precise fitment. Pricing and finish are confirmed in person."
            />
            <ul className="mt-8 space-y-3 text-[var(--color-ink-muted)]">
              {shop.services.map((service) => (
                <li
                  key={service}
                  className="border-l-2 border-[var(--color-accent)] pl-4"
                >
                  {service}
                </li>
              ))}
            </ul>
            <div className="mt-8 space-y-2 text-sm text-white/80">
              <p>
                <span className="font-semibold text-white">Address:</span>{" "}
                {shop.address}
              </p>
              <p>
                <span className="font-semibold text-white">Phone:</span>{" "}
                <a href={`tel:${shop.phone}`} className="hover:underline">
                  {shop.phone}
                </a>
              </p>
              <p>
                <span className="font-semibold text-white">Hours:</span>{" "}
                {shop.openingHours}
              </p>
            </div>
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
                href="/contact"
                className="magnetic-btn rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white"
              >
                Contact details
              </Link>
            </div>
          </div>
          <div className="relative min-h-80 overflow-hidden rounded-2xl border border-white/10">
            <Image
              src="/images/gallery/workshop-bay.jpg"
              alt={`${shop.shopName} workshop`}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
