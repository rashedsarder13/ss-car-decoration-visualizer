# Car Accessories Visualizer & Appointment Platform

Next.js full-stack MVP for a single physical car-accessories shop. Customers select a generic vehicle type, preview accessories, review an estimate, optionally export a PDF, and book an installation appointment.

See `implementation-guide/Car_Accessories_Visualizer_MVP_PRD_and_Technical_Blueprint_1.md` for the source of truth.

## Phase status

- **Phase 1:** Foundation, Prisma schema, admin auth skeleton
- **Phase 2:** Public homepage, gallery, contact/shop section, SEO (`sitemap.xml`, `robots.txt`, LocalBusiness JSON-LD)
- **Phase 3:** Vehicle category selector, lazy-loaded R3F scene, exterior/interior camera presets, WebGL/2D fallback, `GET /api/vehicles`
- **Phase 4:** Accessory categories/products, selection state, live estimate, configuration-driven 3D mapping (`GET /api/products`, `GET /api/categories`)
- **Phase 5:** Review summary, optional notes, client-side PDF download, Book Installation CTA
- **Phase 6:** Booking calendar, 9AM–8PM slots, capacity checks, appointment creation, success page
- **Phase 7:** Customer + shop confirmation emails (Resend or console fallback), recoverable `emailStatus`, resend action
- **Phase 8:** Admin dashboard, appointments, products, categories, vehicles, gallery, shop/booking settings, password change
- **Phase 9 (current):** Unit tests (slots, pricing, mapping, booking validation, login rate limit), a11y (skip link, focus-visible, reduced-motion), security headers + login rate limit, catalog API cache headers, 3D DPR/WebGL fallback polish, mobile nav
- Later: Launch (Phase 10)

## Local setup

1. Copy env file:

```bash
cp .env.example .env
```

2. Start PostgreSQL:

```bash
docker compose up -d
```

3. Install dependencies, migrate, and seed:

```bash
npm install
npx prisma migrate dev --name init
npm run db:seed
```

4. Run the app:

```bash
npm run dev
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin/login
- Default admin comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:watch` | Vitest watch mode |
| `npm run db:migrate` | Create/apply migrations |
| `npm run db:seed` | Seed admin + catalog sample data |

## Phase 9 QA checklist (manual)

- [ ] Mobile: homepage → customizer → review → booking on a phone-width viewport
- [ ] WebGL off / unsupported: 2D fallback shows instead of a blank canvas
- [ ] Keyboard: skip link, focus rings, and booking form without a mouse
- [ ] Admin: unauthenticated `/admin` redirects to login; 8+ failed logins rate-limit
- [ ] Concurrent booking: same slot cannot overbook past capacity

## Owner blockers for later phases

- Brand assets, shop info, product catalog, gallery photos
- Licensed generic vehicle GLB assets under `public/models/vehicles/` (procedural stand-ins are used until then)
- Production database, email (Resend API key + verified `EMAIL_FROM`), and storage providers
