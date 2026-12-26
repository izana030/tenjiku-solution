import { Link, useLocation } from 'react-router';
import { useI18n } from '../i18n/context';
import { LANG_STORAGE_KEY, type Lang } from '../i18n/routes';
import './LanguageSwitcher.css';

/** TR / EN segmented switch. Links to the same page in the other language. */
export function LanguageSwitcher({ onSwitch }: { onSwitch?: () => void }) {
  const { lang, t, alternatePath } = useI18n();
  const { pathname, search } = useLocation();

  const options: { code: Lang; short: string; name: string }[] = [
    { code: 'tr', short: 'TR', name: t.common.lang.tr },
    { code: 'en', short: 'EN', name: t.common.lang.en },
  ];

  const remember = (code: Lang) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
    onSwitch?.();
  };

  return (
    <div className="lang-switch" role="group" aria-label={t.common.lang.label}>
      {options.map((o) => {
        const active = o.code === lang;
        return (
          <Link
            key={o.code}
            to={active ? pathname + search : alternatePath + search}
            className="lang-switch__opt"
            aria-current={active ? 'true' : undefined}
            hrefLang={o.code}
            lang={o.code}
            onClick={() => remember(o.code)}
          >
            {o.short}
            <span className="visually-hidden"> — {o.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
