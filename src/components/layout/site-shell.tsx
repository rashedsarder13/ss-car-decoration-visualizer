"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { ShopInfo } from "@/lib/shop/settings";
import { CursorFX } from "@/components/layout/cursor-fx";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/customizer", label: "Customize" },
  { href: "/gallery", label: "Gallery" },
  { href: "/booking", label: "Book" },
  { href: "/contact", label: "Contact" },
];

function NavLinks({
  className = "",
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className={className} aria-label="Primary">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className="text-sm text-white/70 transition hover:text-[var(--color-accent)]"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteHeader({ shopName }: { shopName: string }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-30 border-b border-white/10 bg-black/25 text-white backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="group relative">
          <span className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight sm:text-2xl">
            {shopName}
          </span>
          <span className="absolute -bottom-1 left-0 h-px w-0 bg-[var(--color-accent)] transition-all duration-300 group-hover:w-full" />
        </Link>

        <NavLinks className="hidden items-center gap-7 md:flex" />

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Toggle menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">Menu</span>
            <span className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-4 bg-white" />
              <span className="block h-0.5 w-4 bg-white" />
              <span className="block h-0.5 w-4 bg-white" />
            </span>
          </button>
          <Link
            href="/customizer"
            className="magnetic-btn hidden rounded-lg bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-[#04110c] sm:inline-flex"
          >
            Start 3D Build
          </Link>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="border-t border-white/10 bg-[#05070c]/95 px-4 py-4 md:hidden"
        >
          <NavLinks
            className="flex flex-col gap-4"
            onNavigate={() => setOpen(false)}
          />
          <Link
            href="/customizer"
            onClick={() => setOpen(false)}
            className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-[#04110c]"
          >
            Start 3D Build
          </Link>
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter({ shop }: { shop: ShopInfo }) {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#070b14]">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 text-sm text-[var(--color-ink-muted)] md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            {shop.shopName}
          </p>
          <p className="mt-3 max-w-md leading-relaxed">{shop.address}</p>
          <p className="mt-3">
            <a href={`tel:${shop.phone}`} className="hover:text-[var(--color-accent)]">
              {shop.phone}
            </a>
          </p>
          <p>
            <a
              href={`mailto:${shop.email}`}
              className="hover:text-[var(--color-accent)]"
            >
              {shop.email}
            </a>
          </p>
          <p className="mt-2">{shop.openingHours}</p>
        </div>
        <div className="md:text-right">
          <p>Installation windows open 9:00 AM – 8:00 PM.</p>
          <div className="mt-4 flex flex-wrap gap-4 md:justify-end">
            <Link
              href="/booking"
              className="font-medium text-[var(--color-accent)] hover:underline"
            >
              Book Installation
            </Link>
            <a
              href={shop.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--color-signal)] hover:underline"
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
    <div className="relative flex min-h-full flex-col">
      <CursorFX />
      {transparentHeader ? (
        <SiteHeader shopName={shop.shopName} />
      ) : (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/85 backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
            <Link
              href="/"
              className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-white"
            >
              {shop.shopName}
            </Link>
            <NavLinks className="hidden items-center gap-7 md:flex" />
            <Link
              href="/customizer"
              className="magnetic-btn rounded-lg bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-[#04110c]"
            >
              Customize
            </Link>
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
      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
        {title}
      </h2>
      <p className="mt-3 text-base text-[var(--color-ink-muted)] sm:text-lg">
        {description}
      </p>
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
          className="interactive-card animate-rise group relative overflow-hidden rounded-2xl border border-white/10 bg-[var(--color-surface)]"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <Image
            src={image.url}
            alt={image.caption ?? "Shop gallery image"}
            width={600}
            height={400}
            className="h-52 w-full object-cover transition duration-700 group-hover:scale-105"
            loading="lazy"
            unoptimized={image.url.endsWith(".svg")}
          />
          {image.caption ? (
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 text-sm text-white/90">
              {image.caption}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  );
}
