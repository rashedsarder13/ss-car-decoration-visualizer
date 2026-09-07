import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { ShopInfo } from "@/lib/shop/settings";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/customizer", label: "Customize" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ shopName }: { shopName: string }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 border-b border-white/10 bg-black/20 text-white backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {shopName}
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-white/75 transition hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <nav className="flex gap-3 text-sm md:hidden" aria-label="Mobile">
            <Link href="/customizer" className="text-white/80">
              Customize
            </Link>
            <Link href="/booking" className="text-white/80">
              Book
            </Link>
            <Link href="/gallery" className="text-white/80">
              Gallery
            </Link>
          </nav>
          <Link
            href="/customizer"
            className="rounded-md bg-[var(--color-accent)] px-3 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-accent-hover)] sm:px-4"
          >
            Customize
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ shop }: { shop: ShopInfo }) {
  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-surface-muted)]">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 text-sm text-[var(--color-ink-muted)] md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-base font-semibold text-[var(--color-ink)]">
            {shop.shopName}
          </p>
          <p className="mt-3 max-w-md">{shop.address}</p>
          <p className="mt-2">
            <a href={`tel:${shop.phone}`} className="hover:text-[var(--color-ink)]">
              {shop.phone}
            </a>
          </p>
          <p>
            <a
              href={`mailto:${shop.email}`}
              className="hover:text-[var(--color-ink)]"
            >
              {shop.email}
            </a>
          </p>
          <p className="mt-2">{shop.openingHours}</p>
        </div>
        <div className="md:text-right">
          <p>Installation appointments available 9:00 AM – 8:00 PM.</p>
          <div className="mt-3 flex flex-wrap gap-4 md:justify-end">
            <Link href="/booking" className="text-[var(--color-accent)] hover:underline">
              Book Installation
            </Link>
            <a
              href={shop.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] hover:underline"
            >
              Open map
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PublicShell({
  shop,
  children,
  transparentHeader = false,
}: {
  shop: ShopInfo;
  children: ReactNode;
  transparentHeader?: boolean;
}) {
  return (
    <div className="flex min-h-full flex-col">
      {transparentHeader ? (
        <SiteHeader shopName={shop.shopName} />
      ) : (
        <header className="border-b border-[var(--color-border)] bg-white/80 backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              {shop.shopName}
            </Link>
            <nav className="hidden items-center gap-6 text-sm md:flex" aria-label="Primary">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[var(--color-ink-muted)] transition hover:text-[var(--color-ink)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <nav className="flex gap-3 text-sm md:hidden" aria-label="Mobile">
                <Link href="/customizer" className="text-[var(--color-ink-muted)]">
                  Customize
                </Link>
                <Link href="/booking" className="text-[var(--color-ink-muted)]">
                  Book
                </Link>
                <Link href="/gallery" className="text-[var(--color-ink-muted)]">
                  Gallery
                </Link>
              </nav>
              <Link
                href="/customizer"
                className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-accent-hover)]"
              >
                Customize
              </Link>
            </div>
          </div>
        </header>
      )}
      <main id="main-content" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter shop={shop} />
    </div>
  );
}

export function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 text-[var(--color-ink-muted)]">{description}</p>
    </div>
  );
}

export function GalleryGrid({
  images,
}: {
  images: Array<{ id: string; url: string; caption: string | null }>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {images.map((image, index) => (
        <figure
          key={image.id}
          className="animate-rise overflow-hidden rounded-lg bg-[var(--color-surface-muted)]"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <Image
            src={image.url}
            alt={image.caption ?? "Shop gallery image"}
            width={600}
            height={400}
            className="h-48 w-full object-cover"
            loading="lazy"
            unoptimized={image.url.endsWith(".svg")}
          />
          {image.caption ? (
            <figcaption className="px-3 py-2 text-sm text-[var(--color-ink-muted)]">
              {image.caption}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  );
}
