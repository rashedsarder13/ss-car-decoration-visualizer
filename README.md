# Car Accessories Visualizer & Appointment Platform

Next.js full-stack MVP for a single physical car-accessories shop. Customers select a generic vehicle type, preview accessories, review an estimate, optionally export a PDF, and book an installation appointment.

See `implementation-guide/Car_Accessories_Visualizer_MVP_PRD_and_Technical_Blueprint_1.md` for the source of truth.

## Phase status

- **Phase 1:** Foundation, Prisma schema, admin auth skeleton
- **Phase 2 (current):** Public homepage, gallery, contact/shop section, SEO (`sitemap.xml`, `robots.txt`, LocalBusiness JSON-LD)
- Later: vehicle 3D loader, customizer, PDF, booking, email, admin CRUD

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
| `npm run db:migrate` | Create/apply migrations |
| `npm run db:seed` | Seed admin + catalog sample data |

## Owner blockers for later phases

- Brand assets, shop info, product catalog, gallery photos
- Licensed generic vehicle GLB assets and anchor maps
- Production database, email, and storage providers
