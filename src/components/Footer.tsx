import { Link } from 'react-router';
import { ArrowUp } from 'lucide-react';
import { useI18n } from '../i18n/context';
import { ROUTE_ORDER } from '../i18n/routes';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import './Footer.css';

export function Footer() {
  const { t, href } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="grid site-footer__grid">
          <div className="site-footer__brand span-5">
            <Link to={href('home')} className="site-footer__logo">
              <Logo subLabel={t.common.brandSub} />
              <span className="visually-hidden"> — {t.common.homeLink}</span>
            </Link>
            <p className="site-footer__slogan">{t.common.slogan}</p>
            <p className="site-footer__about">{t.common.footer.about}</p>
          </div>

          <nav className="span-3 start-7" aria-label={t.common.footer.pages}>
            <h2 className="site-footer__title">{t.common.footer.pages}</h2>
            <ul className="site-footer__links">
              {ROUTE_ORDER.map((key) => (
                <li key={key}>
                  <Link to={href(key)}>{t.common.nav[key]}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="span-3">
            <h2 className="site-footer__title">{t.common.footer.language}</h2>
            <LanguageSwitcher />
          </div>
        </div>

        <div className="plan-rule site-footer__rule" aria-hidden="true" />

        <div className="site-footer__bottom">
          <p className="site-footer__note">
            © {year} TENJIKU SOLUTION · {t.common.footer.rights} {t.common.footer.projectNote}
          </p>
          <a
            href="#top"
            className="site-footer__top"
            onClick={(e) => {
              e.preventDefault();
              const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
              document.getElementById('main')?.focus({ preventScroll: true });
            }}
          >
            {t.common.footer.backToTop}
            <ArrowUp size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
