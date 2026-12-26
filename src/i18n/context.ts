import { createContext, useContext } from 'react';
import type { Lang, RouteKey } from './routes';
import type { Dict } from './strings';

export interface I18nValue {
  lang: Lang;
  t: Dict;
  /** Localised path for a route key in the active language. */
  href: (key: RouteKey) => string;
  /** Same page in the other language. */
  alternatePath: string;
}

export const I18nContext = createContext<I18nValue | null>(null);

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <LanguageProvider>');
  return value;
}
