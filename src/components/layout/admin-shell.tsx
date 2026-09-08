import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { logoutAction } from "@/app/admin/actions";
import { Button } from "@/components/ui";

const adminNav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/appointments", label: "Appointments" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/vehicles", label: "Vehicles" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  return (
    <div
      className="admin-theme min-h-full"
      style={
        {
          ["--color-ink" as string]: "#101820",
          ["--color-ink-muted" as string]: "#5a6570",
          ["--color-surface" as string]: "#eef1f4",
          ["--color-surface-muted" as string]: "#e2e7ec",
          ["--color-border" as string]: "#c8d0d8",
          ["--color-accent" as string]: "#0e7490",
          ["--color-accent-hover" as string]: "#0b5f75",
          color: "#101820",
          background:
            "linear-gradient(180deg, #f5f7f9 0%, #eef1f4 50%, #dde3e9 100%)",
        } as CSSProperties
      }
    >
      <header className="border-b border-[var(--color-border)] bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-sm text-[var(--color-ink-muted)]">Admin</p>
            <p className="font-semibold text-[var(--color-ink)]">Spectra Drive</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-[var(--color-ink-muted)] sm:inline">
              {email}
            </span>
            <form action={logoutAction}>
              <Button type="submit" variant="secondary">
                Log out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex flex-row gap-2 overflow-x-auto lg:flex-col">
          {adminNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-md px-3 py-2 text-sm text-[var(--color-ink-muted)] transition hover:bg-white hover:text-[var(--color-ink)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <section id="main-content" tabIndex={-1}>
          {children}
        </section>
      </div>
    </div>
  );
}
