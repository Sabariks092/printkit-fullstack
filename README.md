# PrintKit — Quality in Print. Precision in Design.

Full-stack **Next.js 16 (App Router)** storefront and **Admin CMS** backed by **Neon PostgreSQL** and **Cloudinary** asset management.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   Copy `.env.example` to `.env.local` and fill in your credentials when ready:
   - `DATABASE_URL` — Neon PostgreSQL connection string
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary keys
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` — Admin login credentials

3. Initialize database tables & seed starter catalog (once `DATABASE_URL` is added):
   ```bash
   npm run db:setup
   ```
   *(You can also click **Initialize Tables & Seed Defaults** inside `/admin`.)*

4. Start the development server:
   ```bash
   npm run dev
   ```
   - Storefront: `http://localhost:3000`
   - Admin Panel: `http://localhost:3000/admin` (defaults to `admin` / `admin123` if `ADMIN_PASSWORD` is unset locally)

## Admin Panel Modules

- `/admin` — Overview & live Neon / Cloudinary integration health
- `/admin/products` — Full product catalog, categories, attributes, pricing matrix, and Cloudinary product images
- `/admin/carousel` — Hero carousel manager with separate **Large (Desktop)**, **Tablet**, and **Small (Mobile)** responsive images and device preview
- `/admin/reviews` — Google Reviews CRUD + overall rating & review link configuration
- `/admin/contact` — Contact phone, WhatsApp order number, address, Google Maps embed, social links, and incoming quote inquiries inbox
- `/admin/media` — Cloudinary media library (upload, filter by folder, copy URL, delete)

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run db:init` — Create Neon PostgreSQL tables
- `npm run db:seed` — Seed default products, carousel slides, reviews, and site settings
- `npm run db:setup` — Run both `db:init` and `db:seed`
