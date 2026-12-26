import { NavLink } from 'react-router';
import { useI18n } from '../i18n/context';
import { ROUTE_ORDER } from '../i18n/routes';
import './Navigation.css';

interface NavigationProps {
  variant: 'bar' | 'menu';
  onNavigate?: () => void;
  id?: string;
}

/** Primary navigation. Active link gets aria-current="page" from NavLink. */
export function Navigation({ variant, onNavigate, id }: NavigationProps) {
  const { t, href } = useI18n();
  return (
    <nav className={`nav nav--${variant}`} aria-label={t.common.nav.label} id={id}>
      <ul className="nav__list">
        {ROUTE_ORDER.map((key) => (
          <li key={key}>
            <NavLink to={href(key)} end className="nav__link" onClick={onNavigate}>
              <span className="nav__text">{t.common.nav[key]}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
