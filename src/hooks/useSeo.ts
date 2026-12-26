import { useEffect } from 'react';
import { useI18n } from '../i18n/context';
import { ROUTES } from '../i18n/routes';
import { OG_IMAGE, OG_LOCALE, SEO, SITE_NAME, SITE_URL, jsonLd, type SeoKey } from '../i18n/seo';

function upsert(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

function meta(key: 'name' | 'property', id: string, content: string) {
  upsert(
    `meta[${key}="${id}"]`,
    () => {
      const m = document.createElement('meta');
      m.setAttribute(key, id);
      return m;
    },
    'content',
    content,
  );
}

function link(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  upsert(
    selector,
    () => {
      const l = document.createElement('link');
      l.rel = rel;
      if (hreflang) l.hreflang = hreflang;
      return l;
    },
    'href',
    href,
  );
}

/** Per-page title, description, Open Graph, canonical, hreflang and JSON-LD. */
export function useSeo(key: SeoKey) {
  const { lang } = useI18n();

  useEffect(() => {
    const entry = SEO[lang][key];
    const path = key === 'notFound' ? null : ROUTES[key][lang];
    const url = path ? SITE_URL + (path === '/' ? '/' : path) : SITE_URL + '/';
    const image = SITE_URL + OG_IMAGE[key];

    document.title = entry.title;
    meta('name', 'description', entry.description);
    meta('name', 'robots', key === 'notFound' ? 'noindex, follow' : 'index, follow');
    meta('property', 'og:type', 'website');
    meta('property', 'og:site_name', SITE_NAME);
    meta('property', 'og:title', entry.title);
    meta('property', 'og:description', entry.description);
    meta('property', 'og:url', url);
    meta('property', 'og:image', image);
    meta('property', 'og:image:width', '1200');
    meta('property', 'og:image:height', '630');
    meta('property', 'og:locale', OG_LOCALE[lang]);
    meta('property', 'og:locale:alternate', OG_LOCALE[lang === 'tr' ? 'en' : 'tr']);
    meta('name', 'twitter:card', 'summary_large_image');
    meta('name', 'twitter:title', entry.title);
    meta('name', 'twitter:description', entry.description);
    meta('name', 'twitter:image', image);

    if (path) {
      link('canonical', url);
      link('alternate', SITE_URL + ROUTES[key as Exclude<SeoKey, 'notFound'>].tr, 'tr');
      link('alternate', SITE_URL + ROUTES[key as Exclude<SeoKey, 'notFound'>].en, 'en');
      link('alternate', SITE_URL + ROUTES[key as Exclude<SeoKey, 'notFound'>].tr, 'x-default');
    } else {
      document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((n) => n.remove());
    }

    let script = document.head.querySelector<HTMLScriptElement>('script[data-jsonld]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.jsonld = '';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd(lang, key));
  }, [key, lang]);
}
