/*
 * SEO data shared by the client (useSeo) and the build-time prerender script.
 * Kept free of runtime imports other than routes.ts so Node can load it directly.
 */
import { ROUTES, type Lang, type RouteKey } from './routes.ts';

/**
 * Planned production origin. Replace after the first Cloudflare Pages deploy if the
 * project name differs (also update public/robots.txt, sitemap and llms.txt via `npm run build`).
 */
export const SITE_URL = 'https://tenjiku-smart-home.pages.dev';
export const SITE_NAME = 'TENJIKU SOLUTION | Smart Home';

export type SeoKey = RouteKey | 'notFound';

interface SeoEntry {
  title: string;
  description: string;
}

export const SEO: Record<Lang, Record<SeoKey, SeoEntry>> = {
  tr: {
    home: {
      title: 'TENJIKU SOLUTION | Smart Home — Akıllı yaşam, yeniden tanımlandı.',
      description:
        'Aydınlatma, iklimlendirme, enerji ve güvenliği tek arayüzde birleştiren akıllı ev konsepti. İnteraktif 3D ev modelini inceleyin.',
    },
    devices: {
      title: 'Akıllı Cihazlar — TENJIKU SOLUTION | Smart Home',
      description:
        'Aydınlatma sistemleri, akıllı termostat, enerji yönetimi ve sensörler: konsept cihazları kategoriye göre filtreleyin ve detaylarını inceleyin.',
    },
    dashboard: {
      title: 'Kontrol Paneli (Demo) — TENJIKU SOLUTION | Smart Home',
      description:
        'Işıkları, sıcaklığı ve cihaz durumlarını yönettiğiniz interaktif akıllı ev simülasyonu. Gerçek cihazlara bağlanmayan bir demodur.',
    },
    contact: {
      title: 'İletişim — TENJIKU SOLUTION | Smart Home',
      description:
        'Proje hakkında soru ve geri bildirimleriniz için demo iletişim formu. İstemci tarafı doğrulama içerir; mesajlar sunucuya gönderilmez.',
    },
    notFound: {
      title: 'Sayfa bulunamadı (404) — TENJIKU SOLUTION | Smart Home',
      description: 'Aradığınız sayfa bu evin planında yok. Ana sayfaya dönerek devam edebilirsiniz.',
    },
  },
  en: {
    home: {
      title: 'TENJIKU SOLUTION | Smart Home — Smart Living. Redefined.',
      description:
        'A smart home concept that brings lighting, climate, energy and security into one interface. Explore the interactive 3D house.',
    },
    devices: {
      title: 'Smart Devices — TENJIKU SOLUTION | Smart Home',
      description:
        'Lighting systems, smart thermostat, energy management and sensors: filter concept devices by category and inspect their details.',
    },
    dashboard: {
      title: 'Control Panel (Demo) — TENJIKU SOLUTION | Smart Home',
      description:
        'An interactive smart home simulation for lights, temperature and device states. It is a demo and does not connect to real devices.',
    },
    contact: {
      title: 'Contact — TENJIKU SOLUTION | Smart Home',
      description:
        'Demo contact form for questions and feedback about the project. Includes client-side validation; messages are not sent to a server.',
    },
    notFound: {
      title: 'Page not found (404) — TENJIKU SOLUTION | Smart Home',
      description: 'The page you are looking for is not on this house plan. Return to the homepage to continue.',
    },
  },
};

export const OG_IMAGE: Record<SeoKey, string> = {
  home: '/og/og-home.jpg',
  devices: '/og/og-devices.jpg',
  dashboard: '/og/og-dashboard.jpg',
  contact: '/og/og-contact.jpg',
  notFound: '/og/og-home.jpg',
};

export const OG_LOCALE: Record<Lang, string> = { tr: 'tr_TR', en: 'en_US' };

/** schema.org JSON-LD. Only verifiable facts: no address, rating or legal entity data. */
export function jsonLd(lang: Lang, key: SeoKey) {
  const path = key === 'notFound' ? null : ROUTES[key][lang];
  const url = path ? SITE_URL + path : SITE_URL;
  const seo = SEO[lang][key];
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#brand`,
      name: 'TENJIKU SOLUTION',
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      slogan: lang === 'tr' ? 'Akıllı yaşam, yeniden tanımlandı.' : 'Smart Living. Redefined.',
      description:
        lang === 'tr'
          ? 'Üniversite final projesi kapsamında tasarlanmış kurgusal çatı teknoloji markası.'
          : 'A fictional umbrella technology brand designed for a university final project.',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: ['tr-TR', 'en-US'],
      publisher: { '@id': `${SITE_URL}/#brand` },
    },
    {
      '@type': key === 'contact' ? 'ContactPage' : 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: seo.title,
      description: seo.description,
      inLanguage: lang === 'tr' ? 'tr-TR' : 'en-US',
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
  ];
  return { '@context': 'https://schema.org', '@graph': graph };
}
