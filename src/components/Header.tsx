import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../i18n/context';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { Logo } from './Logo';
import { Navigation } from './Navigation';
import { LanguageSwitcher } from './LanguageSwitcher';
import './Header.css';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Header() {
  const { t, href, lang } = useI18n();
  const { pathname } = useLocation();
  // The menu belongs to the page it was opened on: navigating or growing to desktop closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 62rem)');
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const open = openAt === pathname && !isDesktop;

  const close = useCallback((returnFocus = true) => {
    setOpenAt(null);
    if (returnFocus) requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  // Solid header once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll lock, Esc to close, focus trap inside the header while open.
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('is-locked');
    const header = headerRef.current;
    const first = header?.querySelector<HTMLElement>('#mobile-menu ' + 'a[href]');
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !header) return;
      const items = Array.from(header.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('is-locked');
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled || open ? ' is-solid' : ''}${open ? ' is-open' : ''}`}
    >
      <div className="container site-header__bar">
        <Link to={href('home')} className="site-header__logo">
          <Logo subLabel={t.common.brandSub} />
          <span className="visually-hidden"> — {t.common.homeLink}</span>
        </Link>

        {isDesktop && <Navigation variant="bar" />}

        <div className="site-header__tools">
          {isDesktop && <LanguageSwitcher />}
          {!isDesktop && (
            <button
              ref={toggleRef}
              type="button"
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.common.menuClose : t.common.menuOpen}
              onClick={() => setOpenAt(open ? null : pathname)}
            >
              <span className="menu-toggle__line" />
              <span className="menu-toggle__line" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && !isDesktop && (
          <motion.div
            id="mobile-menu"
            key={lang}
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.common.nav.label}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="container mobile-menu__inner">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <Navigation variant="menu" onNavigate={() => close(false)} />
              </motion.div>
              <motion.div
                className="mobile-menu__foot"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.24, duration: 0.3 }}
              >
                <span className="mobile-menu__label">{t.common.lang.label}</span>
                <LanguageSwitcher onSwitch={() => close(false)} />
              </motion.div>
              <p className="mobile-menu__slogan">{t.common.slogan}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
