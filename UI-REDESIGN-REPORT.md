# Livance public UI redesign

## What changed

- Restored the contained, photo-led homepage hero with the approved H1, description, orange enquiry action, and the existing Delhi workspace WebP asset. On desktop it uses the viewport height remaining below the header; on smaller screens it grows as needed to keep the content visible.
- Added a four-tab finder for meeting rooms, day passes, virtual offices, and dedicated desks. Its actions use the existing booking, checkout, and enquiry routes. It does not report availability or payment success.
- Added a reusable navy and orange design layer for navigation, buttons, cards, forms, FAQs, tables, hero sections, and responsive layouts across the generated pages.
- Added a desktop member login utility link and refined the existing mobile navigation presentation.
- Kept approved page content in `content/pages.json` and publication rules in `content/settings.json` unchanged.

## SEO regression

`npm run check` passes. The saved baseline in `tests/visual-seo-baseline.json` compares all 24 routes for H1/H2/H3, titles, descriptions, robots, canonicals, Open Graph values, JSON-LD, existing links, and redirect/rewrite configuration. It also hashes approved content and settings. The existing SEO tests check the sitemap, publication gates, utility routes, and form setup.

The homepage photo is an explicit exception to the general photo publication gate, following the redesign brief. Other unapproved photographs and testimonials remain gated. P1/P2 publication status is unchanged.

## Performance and verification

- Hero image: existing optimized WebP, 65,890 bytes; explicit dimensions and high fetch priority. It is not lazy loaded.
- New presentation CSS: 24,252 bytes uncompressed. The existing base CSS is 289,273 bytes uncompressed and remains in use.
- No new package dependency or animation library was added. Motion uses CSS and respects reduced motion settings.
- `npm run build` passes. `npm run check` passes.
- The local marketing preview returned HTTP 200 for the homepage. Visual viewport screenshots could not be completed in the available browser environment. Core Web Vitals and Lighthouse scores were not measured.
- Live Supabase submissions, checkout, payments, email delivery, and Google indexing require testing in the configured deployment; no live result is claimed here.

## Run locally

1. Keep the existing `.env.local` values private and follow `LIVANCE-V3-SETUP.md` for Supabase and email configuration.
2. Run `npm install`.
3. Run `npm run check` and `npm run build`.
4. Run `npm run dev` for the full site, API, and portal. For the generated marketing pages alone, run `npm run preview:site` and open `http://127.0.0.1:4174/`.
