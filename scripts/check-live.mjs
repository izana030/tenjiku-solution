// Checks a deployed site: status codes, per-page SEO tags and every internal link/asset.
// Usage: node scripts/check-live.mjs [baseUrl=https://tenjikusolution.com]
const base = (process.argv[2] ?? 'https://tenjikusolution.com').replace(/\/$/, '');
const pages = ['/', '/cihazlar', '/kontrol-paneli', '/iletisim', '/en', '/en/devices', '/en/dashboard', '/en/contact'];
const problems = [];
const seen = new Map();

async function status(url) {
  if (seen.has(url)) return seen.get(url);
  const res = await fetch(url, { redirect: 'manual' });
  seen.set(url, res.status);
  return res.status;
}

const attr = (html, re) => [...html.matchAll(re)].map((m) => m[1]);

for (const p of pages) {
  const res = await fetch(base + p, { redirect: 'manual' });
  const html = await res.text();
  const one = (re) => html.match(re)?.[1];
  const row = {
    page: p,
    status: res.status,
    title: one(/<title>([^<]*)<\/title>/),
    description: !!one(/<meta name="description" content="([^"]+)"/),
    canonical: one(/<link rel="canonical" href="([^"]+)"/),
    hreflang: attr(html, /<link rel="alternate" hreflang="([^"]+)"/g).join(','),
    og: attr(html, /<meta property="(og:[a-z:_]+)"/g).length,
    twitter: attr(html, /<meta name="(twitter:[a-z]+)"/g).length,
    jsonLd: (() => {
      try {
        return JSON.parse(one(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/) ?? '')['@graph'].length;
      } catch {
        return 0;
      }
    })(),
    lang: one(/<html lang="([^"]+)"/),
  };
  console.log(JSON.stringify(row));
  if (res.status !== 200) problems.push(`${p}: status ${res.status}`);
  if (row.canonical !== base + (p === '/' ? '/' : p) && row.canonical !== base + p) problems.push(`${p}: canonical ${row.canonical}`);
  if (row.hreflang !== 'tr,en,x-default') problems.push(`${p}: hreflang ${row.hreflang}`);
  if (!row.description || row.og < 8 || row.twitter < 4 || row.jsonLd < 3) problems.push(`${p}: missing meta`);
  if (/pages\.dev/.test(html)) problems.push(`${p}: old pages.dev address`);

  const refs = [
    ...attr(html, /\b(?:href|src)="([^"#]+)"/g),
    ...attr(html, /<(\/[^>;]+)>; rel=/g),
  ].filter((u) => u.startsWith('/') || u.startsWith(base));
  for (const r of new Set(refs)) {
    const url = r.startsWith('/') ? base + r : r;
    const s = await status(url);
    if (s >= 400) problems.push(`${p}: broken ${r} (${s})`);
  }
}

for (const [path, want] of [
  ['/test404', 404],
  ['/en/test404', 404],
  ['/robots.txt', 200],
  ['/sitemap.xml', 200],
  ['/llms.txt', 200],
  ['/site.webmanifest', 200],
  ['/og/og-home.jpg', 200],
]) {
  const res = await fetch(base + path, { redirect: 'manual' });
  const body = await res.text();
  const old = /pages\.dev/.test(body);
  console.log(JSON.stringify({ path, status: res.status, oldDomain: old }));
  if (res.status !== want) problems.push(`${path}: status ${res.status}, expected ${want}`);
  if (old) problems.push(`${path}: old pages.dev address`);
}

// every sitemap URL must resolve
const sitemap = await (await fetch(base + '/sitemap.xml')).text();
for (const loc of attr(sitemap, /<loc>([^<]+)<\/loc>/g)) {
  const s = await status(loc);
  if (s !== 200) problems.push(`sitemap ${loc}: ${s}`);
}

console.log(`checked ${seen.size} internal URLs`);
console.log(problems.length ? `PROBLEMS:\n- ${problems.join('\n- ')}` : 'no problems');
process.exitCode = problems.length ? 1 : 0;
