# Rian Fernandez Atelier — Project Handoff

**Updated:** 2026-12-05  
**Repo:** `/Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website`  
**Branch / Sync:** `main...origin/main` @ `1744c8c` (clean working tree; no local dev server running)  
**Production URL:** `https://rian-fernandez.com`  
**Asset CDN:** `https://cdn.rian-fernandez.com` (Cloudflare R2 bucket `rian-fernandez-assets`)

---

## 1. User Preferences & Ground Rules
- **Never `git push` unless the user explicitly says `"push"`.**
- All `git commit` calls in sandbox require: `-c user.name="Bruce Dela Cruz" -c user.email="brucedlc@Bruces-MacBook-Air.local"`.
- **No `"Salon"` copy:** Never use the word `"Salon"` in user-facing UI or emails—always use **`Atelier`**.
- **Design System:** Pure `#FFFFFF` / `#F6F5F3` warm stone / `#161412` obsidian / `#7D633A` gold; **Bodoni Moda** display serif + **Plus Jakarta Sans** body sans.
- **Zero scroll flicker on iOS:** Floating Atelier Concierge pill (`ConciergeFloat.tsx`) and Landing/Bridal sticky subheader jump bars were permanently removed.

---

## 2. Live Production Infrastructure
- **Hosting & Edge Functions:** Cloudflare Pages (`wrangler.toml` → `name = "rianfernandez"`, `pages_build_output_dir = "dist"`).
- **Database (D1):** `DB` → `rf-atelier-db` (`b346f73d-07f6-47bb-b3a6-bf99d123feb5`).
- **Object Storage / CDN (R2):** `R2_BUCKET` → `rian-fernandez-assets`, bound via `wrangler.toml` (`[[r2_buckets]]`). Public custom domain `https://cdn.rian-fernandez.com`.
  - [functions/api/admin/upload.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/functions/api/admin/upload.ts) uploads to `env.R2_BUCKET` (`uploads/<safeName>`, immutable 1-year cache) and returns `https://cdn.rian-fernandez.com/uploads/...`.
  - [src/lib/imageCompression.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/lib/imageCompression.ts) compresses uploads in-browser before upload (`MAX_DIMENSION = 1200`, `TARGET_MAX_BYTES = 220 KB`, WebP/JPEG step-down, never exceeds original file size).
- **Cloudflare Image Transformations:** Enabled on `rian-fernandez.com` (`This zone only`).
  - [functions/_middleware.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/functions/_middleware.ts) injects dynamic SEO/OG tags and rewrites product `og:image` URLs via `toSocialOgUrl(...)` to `/cdn-cgi/image/width=1200,height=630,fit=cover,gravity=0.5x0.15,format=jpeg,quality=85/...`.
- **Auth (Clerk Production):**
  - Domain `rian-fernandez.com` verified (`clerk.rian-fernandez.com`, `accounts.rian-fernandez.com`).
  - Google OAuth configured with custom Google Cloud credentials (`Rian Fernandez Atelier`).
  - Production env vars set in Cloudflare Pages (`VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`). Local `.env.local` stays on Clerk dev keys for `localhost`.
- **Email (Resend):**
  - Domain `rian-fernandez.com` verified (Tokyo `ap-northeast-1`); sender **`Rian Fernandez Atelier <rf-atelier@rian-fernandez.com>`**, reply-to `rianfernandez888@gmail.com`.
  - [functions/_lib/resend.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/functions/_lib/resend.ts): shared email template + `sendResendEmail`.
  - [functions/api/public/welcome.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/functions/api/public/welcome.ts) + [src/context/AtelierContext.tsx](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/context/AtelierContext.tsx): welcomes newly created accounts once (`welcomed_users` D1 table).
  - [functions/api/public/subscribe.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/functions/api/public/subscribe.ts): welcomes new Inner Circle newsletter signups.
  - [functions/api/public/inquire.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/functions/api/public/inquire.ts): saves appointment/RTW inquiries with `RF-YYYY-XXXX` reference codes, readable Atelier names (`Makati Atelier`, `Alcala Atelier`, `Virtual Consultation`), and sends client confirmation + `rianfernandez888@gmail.com` notification.
  - [functions/api/admin/newsletter.ts](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/functions/api/admin/newsletter.ts): Admin broadcast endpoint.

---

## 3. Key Frontend Architecture & Recent Changes
- **Code Splitting & Chunk Recovery ([src/App.tsx](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/App.tsx)):**
  - `LandingPage` is eager; all 14 secondary routes use `lazyWithRetry(...)` (auto-reloads once on stale deploy chunk mismatch) + `<Suspense>`.
  - `/admin/*` hides storefront `<Navbar />` and `<Footer />` and renders a dedicated sticky `Atelier Admin` header shell.
- **Landing Page ([src/pages/LandingPage.tsx](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/pages/LandingPage.tsx)):**
  - Pure uncaptioned portrait (`aspect-[2/3]`, `gap-1`) cards linking directly to their category routes:
    1. **Ready-to-Wear** (`#landing-rtw`, `#FFFFFF`, 3-col lookbook; centered horizontal snap carousel on `< sm`)
    2. **Haute Couture** (`#landing-couture`, `#F6F5F3`, text left / 3 portraits right; 2×2 on `< sm`)
    3. **Bridal Couture** (`#landing-bridal`, `#FFFFFF`, staggered 3-col triptych; centered horizontal snap carousel on `< sm`)
    4. **Atelier Archive** (`#landing-archive`, `#F6F5F3`, 3 portraits left / text right; 2×2 on `< sm`)
    5. **Crowned Atelier** (`#landing-crowned`, `#161412`, 3 staggered portraits + 4 `MILESTONES`)
  - Desktop viewport fit applies at `lg:min-h-[calc(100svh-5rem)]` so iPad portrait (`768×1024`) has natural vertical spacing.
  - Consultation band copy: `Private Consultations` / `By Private Appointment, Step Inside the Atelier.` / `Request a Consultation`.
- **Product Detail Page ([src/pages/ProductDetailPage.tsx](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/pages/ProductDetailPage.tsx)):**
  - Balanced `7/5` (`lg:col-span-7` 2×2 gallery / `lg:col-span-5` sticky details with `max-w-lg`), fullscreen lightbox zoom, `fetchPriority="high"` on primary image, `loading="lazy"` on secondary pages.
- **Appointment Booking ([src/components/SalonBooking.tsx](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/components/SalonBooking.tsx)):**
  - Includes **Preferred Time** window (`Flexible`, `Morning`, `Afternoon`, `Late Afternoon`); **Virtual Consultations** auto-detect visitor timezone and convert to Philippine Time (`PHT`).
- **Admin Portal ([src/pages/AdminPage.tsx](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/pages/AdminPage.tsx) & [src/components/CdnImageUploader.tsx](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/src/components/CdnImageUploader.tsx)):**
  - Utility-first readable typography, edge-to-edge mobile bands, 1-tap scrollable top tabs + Catalog category tabs + Inquiries status filter tabs, aligned `/admin/landing` sections (Hero → Category Lookbooks → Atelier Invitation).
- **SEO ([index.html](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/index.html), [public/robots.txt](file:///Users/brucedlc/.gemini/antigravity/scratch/rian-fernandez-website/public/robots.txt)):**
  - Updated to `https://rian-fernandez.com/`, preloads `/images/hero-couture.jpg`, allows `facebookexternalhit` & `Facebot` in `robots.txt`.

---

## 4. Pending / Optional Next Steps
1. **Replace test data with real catalog:** Delete `Test Couture` (`https://rian-fernandez.com/haute-couture/test-couture`) and test inquiry from `/admin`, then upload real Couture, Bridal, Ready-to-Wear, and Atelier Archive pieces.
2. **Google Search Console:** Verify `rian-fernandez.com` and submit `https://rian-fernandez.com/sitemap.xml` once real listings are live.
3. **Optional Admin UX enhancements (deferred by user):**
   - Sticky Save Bar + Unsaved Changes guard + `View Live ↗` link on `/admin/landing`, `/admin/bridal`, and `/admin/house`.
   - Top KPI summary strip & floating save toasts.
4. **Optional E-Commerce Payments (later):** PayMongo (PH cards/GCash/Maya) + PayPal Business once DTI/SEC + BIR 2303 docs are ready.
