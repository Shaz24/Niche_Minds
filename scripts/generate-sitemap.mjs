import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://oneuponzero.com';
const today = new Date().toISOString().slice(0, 10);

// Strictly public, canonical, non-redirecting, indexable pages only.
// Excludes authentication (/login, /signup, /forgot-password, /reset-password),
// authenticated workspace (/discover, /onboarding, /people, /profile/*, /discussions*, /notifications, /search, /settings),
// and administrative (/admin*) routes.
const PUBLIC_ROUTES = [
  { loc: `${SITE_URL}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${SITE_URL}/communities`, changefreq: 'daily', priority: '0.9' },
  { loc: `${SITE_URL}/about`, changefreq: 'monthly', priority: '0.7' },
  { loc: `${SITE_URL}/how-it-works`, changefreq: 'monthly', priority: '0.7' },
  { loc: `${SITE_URL}/help`, changefreq: 'monthly', priority: '0.6' },
  { loc: `${SITE_URL}/privacy`, changefreq: 'yearly', priority: '0.4' },
];

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const urlEntries = PUBLIC_ROUTES.map(
  (route) =>
    `  <url>\n    <loc>${escapeXml(route.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`
).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;

const outPath = path.resolve('public/sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated sitemap.xml with ${PUBLIC_ROUTES.length} canonical URLs -> ${outPath}`);
