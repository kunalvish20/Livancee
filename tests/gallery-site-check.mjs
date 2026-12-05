import assert from 'node:assert/strict';
import { pages, renderPage, settings } from '../scripts/build-site.mjs';

const page = path => pages.find(item => item.path === path);
const countCards = html => (html.match(/class="gallery-card"/g) || []).length;
const files = [
  'gh-workspace.webp', 'gh-reception.webp', 'gh-lounge.webp', 'gh-cabin.webp',
  'gh-huddle-room.webp', 'gh-boardroom.webp', 'gh-pantry.webp',
  'cc-open-desks.webp', 'cc-cabin.webp', 'cc-meeting-room-a.webp', 'cc-meeting-room-b.webp',
];

assert.equal(countCards(renderPage(page('/gallery'), false)), 0, 'Unapproved photos must stay off the public gallery');
assert.equal(countCards(renderPage(page('/gallery'), true)), files.length, 'Local gallery preview should contain every project photo');
assert.equal(countCards(renderPage(page('/locations/nh-8'), true)), 3, 'Location preview should show three photos');

const previousApproved = settings.approvedPhotos;
const previousFiles = settings.approvedPhotoFiles;
try {
  settings.approvedPhotos = true;
  settings.approvedPhotoFiles = files;
  const gallery = renderPage(page('/gallery'), false);
  assert.equal(countCards(gallery), files.length, 'Approved public gallery should contain every photo');
  for (const file of files) assert.ok(gallery.includes(`/site/${file}`), `${file} missing from gallery`);
  assert.equal(countCards(renderPage(page('/locations/nh-8'), false)), 3);
  assert.equal(countCards(renderPage(page('/locations/ghitorni'), false)), 3);
} finally {
  settings.approvedPhotos = previousApproved;
  settings.approvedPhotoFiles = previousFiles;
}

console.log('✓ Gallery preview, all 11 photos and public approval gate validated');
