# Livance website update — SEOILabs Version 2 (30 Nov 2026)

## Start the project

Use Node.js 22 LTS. Open this folder in VS Code. Copy your original project's `.env.local` into this folder (it was intentionally excluded from this delivery). If starting fresh, copy `.env.example` to `.env.local` and fill the credentials. Never commit this file.

```sh
npm install
npm run dev
```

Open http://localhost:5173. Admin: http://localhost:5173/admin. Member: http://localhost:5173/user-login. Existing Supabase authentication and email adapter are retained. On your existing database, execute `sql/004_seo_enquiry.sql` once in Supabase SQL Editor. Fresh databases need SQL 001, 002, 003, then 004. This makes email optional as requested. Enquiries go to the existing `livance_enquiries` table and appear in admin on refresh; Resend notification uses existing server environment variables.

To inspect marketing pages without dependencies (no API, sign-in or booking): `npm run preview:site` (http://127.0.0.1:4174).

## Delivery coverage

- 13 public marketing page specs imported, using the provided source Markdown (including Home's nine sections). Original CSS, palette, type and components retained; page content is reflowed into responsive layouts rather than pixel-identical old content.
- 24 planned routes generated; 8 later pages have draft outlines based on the pasted sitemap, not full SEOILabs copy. Their menu links are hidden and they are noindex until approved. The other three routes are legal pages; final legal copy was not supplied. Full source Markdown is in `content/source`, generated content in `content/pages.json`, and unresolved source markers in `content/pending.json`.
- Real URL navigation, SEO titles/meta/canonicals, permitted schema, sitemap, robots, CTA presets, local WebP previews, and reduced-motion-aware view transitions. FAQ content is visible, with no FAQ schema. No invented testimonials or ratings. Tracking events are pushed into `window.dataLayer`; connect the site's GTM/analytics container separately.
- The original member/admin/booking interface is retained in the React portal. Existing project handles booking requests only; no real Razorpay payment, KYC/e-sign or document issuance integration is present. Do not treat its requests as paid. Existing `/book` flow uses the retained meeting room screen. Virtual office checkout plan presets and pricing were corrected. Production forms and booking entry points are gated until legal copy is approved; local preview permits testing.
- Two centre addresses/phone/hours, pricing, terms and launch flags in `content/settings.json`. The original photos from the uploaded ZIP are candidates only; they are visible locally and hidden on public deployment until `approvedPhotos` is true. Confirm actual locations, rights and approval before changing that flag. No stock photos added. Review all copy claims with Livance.

## Before production launch

1. Provide approved full legal text (see `content/legal/README.md`) and set approval flags. Confirm legal policy dates, renewal, deposit refund and cancellation details. Do not enable production forms or booking before this is done.
2. Confirm the 117 unresolved source markers in `content/pending.json` and additional missing answers in the original source files. Import missing page specs 16–24 from SEOILabs, replacing the draft/outline content. Review `content/pages.json` and activate approved later URLs in `liveLaterPages`.
3. Approve centre photos, exact Google Business listing URLs and approved testimonials. Current directions links are full-address searches, not verified listing links. Delhi WhatsApp stays absent pending approval. Confirm the supplied centre numbers, hours and addresses.
4. Confirm no active ads point to `/landing`, then set `landingRedirectApproved:true`. Enable `/hot-desk` 301 only once `/hot-desks` is truly live (add `/hot-desks` to `liveLaterPages` and set `hotDesksLive:true`). Before confirmation these legacy URLs serve non-redirect fallback pages. The old URL remains usable. Run `node scripts/build-site.mjs --config` after changing settings and commit `vercel.json` before deploying. Vercel configuration uses explicit page rewrites and a distinct portal HTML entry.
5. Run `npm run check` and `npm run build`. Test enquiry submission both with and without email, admin display, sign-in, booking requests, direct navigation and mobile on your actual Supabase environment. Test real payment and KYC separately after adding their secure integrations. Review existing admin-managed catalogue records for old centre metadata. No live database or email credentials were used here.

## Verification in this delivery

`npm run check` passes: original CSS parity, embedded scripts, backend syntax, bridge unit checks, generated 24 routes, canonical/JSON-LD, placeholders, page count, sitemap exclusions, form fields, and utility routes. Vite dependency installation could not be completed in the execution environment because npm registry DNS access failed (EAI_AGAIN), so full `npm run build` and live integrations have not been verified. Dependency-free page generator runs successfully.

## Latest update
Read `LIVANCE-V3-SETUP.md` for the full 24-page site rules update and SQL 005 migration.
