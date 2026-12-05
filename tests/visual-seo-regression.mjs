import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { pages, renderPage, routesConfig, settings } from '../scripts/build-site.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const baselineFile = path.join(root, 'tests/visual-seo-baseline.json');
const hash = file => createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const first = (html, pattern) => html.match(pattern)?.[1] ?? null;
const all = (html, pattern) => [...html.matchAll(pattern)].map(m => m[1]);
const snapshot = () => ({
  approvedContent: hash('content/pages.json'),
  settings: hash('content/settings.json'),
  routes: routesConfig(),
  pages: pages.map(page => {
    const html = renderPage(page);
    return {
      path: page.path,
      h1: all(html, /<h1\b[^>]*>(.*?)<\/h1>/gs),
      h2: all(html, /<h2\b[^>]*>(.*?)<\/h2>/gs),
      h3: all(html, /<h3\b[^>]*>(.*?)<\/h3>/gs),
      title: first(html, /<title>(.*?)<\/title>/s),
      description: first(html, /<meta name="description" content="(.*?)">/s),
      robots: first(html, /<meta name="robots" content="(.*?)">/s),
      canonical: first(html, /<link rel="canonical" href="(.*?)">/s),
      og: all(html, /<meta property="og:[^"]+" content="(.*?)">/gs),
      schema: first(html, /<script type="application\/ld\+json">(.*?)<\/script>/s),
      links: [...new Set(all(html, /<a\b[^>]*href="(.*?)"/gs))].sort(),
    };
  }),
});

if (process.argv.includes('--write-baseline')) {
  fs.writeFileSync(baselineFile, JSON.stringify(snapshot(), null, 2) + '\n');
  console.log('Saved baseline for 24 approved routes');
} else {
  const before = JSON.parse(fs.readFileSync(baselineFile, 'utf8'));
  const after = snapshot();
  assert.equal(after.pages.length, 24);
  assert.equal(after.approvedContent, before.approvedContent, 'Approved page content changed');
  assert.equal(after.settings, before.settings, 'Publication or business rules changed');
  assert.deepEqual(after.routes, before.routes, 'Redirects or rewrites changed');
  for (let i = 0; i < before.pages.length; i++) {
    const old = before.pages[i], current = after.pages[i];
    for (const key of ['path', 'h1', 'h2', 'h3', 'title', 'description', 'robots', 'canonical', 'og', 'schema']) {
      assert.deepEqual(current[key], old[key], `${old.path}: ${key} changed`);
    }
    for (const href of old.links) assert.ok(current.links.includes(href), `${old.path}: lost link ${href}`);
  }
  const home = renderPage(pages[0]);
  assert.match(home, /class="home-hero-media"/);
  assert.match(home, /src="\/site\/gh-reception.webp"/);
  assert.match(home, /data-booking-finder/);
  for (const tab of ['Meeting room', 'Day pass', 'Virtual office', 'Dedicated desk']) assert.ok(home.includes(tab));
  console.log('24 route SEO, links, approved copy source, publication rules, hero and booking tabs preserved');
}
