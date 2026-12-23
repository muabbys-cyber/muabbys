# Muabby's Collection — Official Website & Shop Manager (`muabbys.com`)

Corporate Footwear House, Retail Boutique, Wholesale Trade Studio, and Mobile-First Plain-English Shop Manager for **Muabby's Collection** (Ghana).

## Key Features
- **Interactive Boutique Showroom:** Brass & oak display rack with 2.2x craft zoom, studio/on-foot toggle, and animated shoebox bag dock.
- **Wholesale Trade Studio:** Mixed EU 40–45 carton builder (6-pair / 12-pair / 24-pair tiers), live volume discounts, and 1-click printable PDF Proforma Quotes.
- **Corporate & Institutional Pages:** Dedicated `/about`, `/corporate`, and `/contact` pages with downloadable Company Profile PDF and `CORP-XXXX` trade quote capture.
- **Shop Manager (`/admin`):** Installable mobile PWA with live Supabase Realtime order alerts, Cloudinary image/video uploads, quote pricing & deposit/paid tracking, CRM directory, promo codes, 1-click Excel CSV export, and WebAuthn Face ID / Fingerprint unlock.

## Tech Stack
- **Frontend:** React 19, Vite 6, Tailwind CSS 4, Framer Motion
- **Backend & Realtime:** Supabase (Postgres, Auth, Realtime, Edge Functions)
- **Media CDN:** Cloudinary
- **Hosting & Domain:** Vercel + Cloudflare (`muabbys.com`) + Resend transactional email

## Local Development
```bash
npm install
npm run dev
```
- Storefront: `http://localhost:5173`
- Shop Manager: `http://localhost:5173/admin.html`
