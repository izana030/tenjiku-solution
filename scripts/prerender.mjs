// Post-build: writes one HTML file per localised route with its own <head> (title,
// description, Open Graph, canonical, hreflang, JSON-LD), plus 404.html, sitemap.xml,
// robots.txt and llms.txt. Static hosts then serve correct metadata without a server.
// Node ≥ 22.18 loads the shared TypeScript SEO module directly (type stripping).
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { ROUTES, ROUTE_ORDER } from '../src/i18n/routes.ts';
import { OG_IMAGE, OG_LOCALE, SEO, SITE_NAME, SITE_URL, jsonLd } from '../src/i18n/seo.ts';

const DIST = 'dist';
const template = await readFile(join(DIST, 'index.html'), 'utf8');
const manifest = JSON.parse(await readFile(join(DIST, '.vite', 'manifest.json'), 'utf8'));
const PAGE_SRC = {
  home: 'src/pages/Home.tsx',
  devices: 'src/pages/Devices.tsx',
  dashboard: 'src/pages/Dashboard.tsx',
  contact: 'src/pages/Contact.tsx',
  notFound: 'src/pages/NotFound.tsx',
};

/** modulepreload + stylesheet links for a route chunk and its static imports. */
function routeLinks(key) {
  const seen = new Set();
  const js = [];
  const css = [];
  const walk = (id) => {
    if (seen.has(id) || !manifest[id]) return;
    seen.add(id);
    const chunk = manifest[id];
    if (!chunk.isEntry) js.push(chunk.file);
    (chunk.css ?? []).forEach((c) => css.push(c));
    (chunk.imports ?? []).forEach(walk);
  };
  walk(PAGE_SRC[key]);
  return [
    ...css.filter((c, i) => css.indexOf(c) === i && !template.includes(c)).map((c) => `<link rel="stylesheet" href="/${c}" />`),
    ...js.map((f) => `<link rel="modulepreload" href="/${f}" />`),
  ];
}

// Preload the two latin variable fonts used above the fold.
const assets = await readdir(join(DIST, 'assets'));
const fontLinks = ['unbounded-latin-wght-normal', 'figtree-latin-wght-normal']
  .map((n) => assets.find((a) => a.startsWith(n) && a.endsWith('.woff2')))
  .filter(Boolean)
  .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const abs = (path) => SITE_URL + path;

function head(lang, key) {
  const seo = SEO[lang][key];
  const other = lang === 'tr' ? 'en' : 'tr';
  const path = key === 'notFound' ? null : ROUTES[key][lang];
  const url = path ? abs(path) : abs('/');
  const image = abs(OG_IMAGE[key]);
  const tags = [
    `<meta name="robots" content="${key === 'notFound' ? 'noindex, follow' : 'index, follow'}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    `<meta property="og:locale:alternate" content="${OG_LOCALE[other]}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ];
  if (path) {
    tags.push(
      `<link rel="canonical" href="${url}" />`,
      `<link rel="alternate" hreflang="tr" href="${abs(ROUTES[key].tr)}" />`,
      `<link rel="alternate" hreflang="en" href="${abs(ROUTES[key].en)}" />`,
      `<link rel="alternate" hreflang="x-default" href="${abs(ROUTES[key].tr)}" />`,
    );
  }
  if (key === 'home') {
    // The hero poster is the LCP element: fetch it early.
    tags.push(
      `<link rel="preload" as="image" type="image/webp" href="/images/hero-house-1440.webp" imagesrcset="/images/hero-house-800.webp 800w, /images/hero-house-1440.webp 1440w, /images/hero-house-2000.webp 2000w" imagesizes="100vw" fetchpriority="high" />`,
    );
  }
  tags.push(...fontLinks);
  tags.push(`<script type="application/ld+json" data-jsonld="">${JSON.stringify(jsonLd(lang, key)).replace(/</g, '\\u003c')}</script>`);

  return template
    .replace('<html lang="tr">', `<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${esc(seo.title)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${esc(seo.description)}" />`)
    .replace('<!--seo-->', tags.join('\n    '))
    // route chunks after Vite's own entry links so the CSS cascade order is preserved
    .replace('</head>', `  ${routeLinks(key).join('\n    ')}\n  </head>`);
}

async function write(file, html) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

let count = 0;
for (const key of ROUTE_ORDER) {
  for (const lang of ['tr', 'en']) {
    const path = ROUTES[key][lang];
    // /cihazlar -> cihazlar.html: static hosts (Cloudflare Pages, Netlify) serve it at the clean URL without a redirect
    const file = path === '/' ? join(DIST, 'index.html') : join(DIST, `${path.slice(1)}.html`);
    await write(file, head(lang, key));
    count++;
  }
}
await write(join(DIST, '404.html'), head('tr', 'notFound'));

// sitemap with hreflang alternates
const today = new Date().toISOString().slice(0, 10);
const urls = ROUTE_ORDER.flatMap((key) =>
  ['tr', 'en'].map(
    (lang) => `  <url>
    <loc>${abs(ROUTES[key][lang])}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="tr" href="${abs(ROUTES[key].tr)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${abs(ROUTES[key].en)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(ROUTES[key].tr)}" />
  </url>`,
  ),
);
await write(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
);

await write(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`);

const llms = `# TENJIKU SOLUTION | Smart Home

> University final project: a bilingual (Turkish default, English) marketing and demo website for the
> smart home line of TENJIKU SOLUTION, a fictional umbrella technology brand. Products are concept
> designs; the control panel is a browser-only simulation; the contact form sends nothing.

Slogans: "Akıllı yaşam, yeniden tanımlandı." / "Smart Living. Redefined."

## Pages

- [Ana Sayfa](${abs('/')}) / [Home](${abs('/en')}): interactive 3D smart home model with Home, Night and Off lighting modes; overview of lighting, climate, energy and security.
- [Akıllı Cihazlar](${abs('/cihazlar')}) / [Smart Devices](${abs('/en/devices')}): twelve concept devices filterable by category (lighting, thermostat, energy, sensors) with detail views.
- [Kontrol Paneli](${abs('/kontrol-paneli')}) / [Control Panel](${abs('/en/dashboard')}): demo simulation of lights, thermostat, devices, house modes and a sample energy chart; state stored in localStorage.
- [İletişim](${abs('/iletisim')}) / [Contact](${abs('/en/contact')}): demo form with client-side validation; messages are not sent or stored.

## Facts and limits

- No real company, customers, prices, ratings, addresses or certifications exist.
- Device specifications are design targets, not measured data.
- Built with React, TypeScript, Vite, React Router, Three.js (React Three Fiber, Drei) and Motion.
`;
await write(join(DIST, 'llms.txt'), llms);

console.log(`prerendered ${count} routes + 404.html, sitemap.xml, robots.txt, llms.txt`);
