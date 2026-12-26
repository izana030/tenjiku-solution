import { useEffect, useMemo, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { I18nContext, type I18nValue } from './context';
import { LANG_STORAGE_KEY, ROUTES, langFromPath, translatePath } from './routes';
import { STRINGS } from './strings';

/** Language comes from the URL; the choice is remembered in localStorage and on <html lang>. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      /* storage unavailable (private mode): language still follows the URL */
    }
  }, [lang]);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      t: STRINGS[lang],
      href: (key) => ROUTES[key][lang],
      alternatePath: translatePath(pathname, lang === 'tr' ? 'en' : 'tr'),
    }),
    [lang, pathname],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
