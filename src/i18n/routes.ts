export type Lang = 'tr' | 'en';
export type RouteKey = 'home' | 'devices' | 'dashboard' | 'contact';

export const LANGS: Lang[] = ['tr', 'en'];
export const DEFAULT_LANG: Lang = 'tr';
export const LANG_STORAGE_KEY = 'tenjiku.lang';

/** Localised, meaningful URLs. Turkish lives at the root, English under /en. */
export const ROUTES: Record<RouteKey, Record<Lang, string>> = {
  home: { tr: '/', en: '/en' },
  devices: { tr: '/cihazlar', en: '/en/devices' },
  dashboard: { tr: '/kontrol-paneli', en: '/en/dashboard' },
  contact: { tr: '/iletisim', en: '/en/contact' },
};

export const ROUTE_ORDER: RouteKey[] = ['home', 'devices', 'dashboard', 'contact'];

export function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1);
  return pathname || '/';
}

export function langFromPath(pathname: string): Lang {
  const p = normalizePath(pathname);
  return p === '/en' || p.startsWith('/en/') ? 'en' : 'tr';
}

export function routeKeyFromPath(pathname: string): RouteKey | null {
  const p = normalizePath(pathname);
  for (const key of ROUTE_ORDER) {
    if (ROUTES[key].tr === p || ROUTES[key].en === p) return key;
  }
  return null;
}

/** Path of the same page in another language. Unknown (404) paths keep their tail. */
export function translatePath(pathname: string, target: Lang): string {
  const key = routeKeyFromPath(pathname);
  if (key) return ROUTES[key][target];
  const p = normalizePath(pathname);
  const isEn = langFromPath(p) === 'en';
  if (target === 'en') return isEn ? p : `/en${p}`;
  return isEn ? p.slice(3) || '/' : p;
}
