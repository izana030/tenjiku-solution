import { Home as HomeIcon } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useI18n } from '../i18n/context';
import { Button } from '../components/Button';
import { FloorPlan } from '../components/FloorPlan';
import type { RoomLights } from '../data/home';
import './NotFound.css';

const LIGHTS: RoomLights = {
  living: { on: true, brightness: 55 },
  kitchen: { on: false, brightness: 50 },
  bath: { on: false, brightness: 50 },
  office: { on: false, brightness: 50 },
  hall: { on: true, brightness: 40 },
  bedroom: { on: false, brightness: 50 },
};

export default function NotFound() {
  useSeo('notFound');
  const { t, lang, href } = useI18n();
  const n = t.notFound;
  const other = lang === 'tr' ? 'en' : 'tr';

  return (
    <div className="container not-found">
      <div className="grid not-found__grid">
        <div className="not-found__copy span-6">
          <p className="not-found__code" aria-hidden="true">
            404
          </p>
          <h1 className="not-found__title">{n.title}</h1>
          <p className="not-found__text">{n.text}</p>
          <div className="not-found__other" lang={other}>
            <p className="not-found__other-title">{n.otherTitle}</p>
            <p>{n.otherText}</p>
          </div>
          <Button to={href('home')} size="lg" icon={<HomeIcon />} iconPosition="start">
            {n.button}
          </Button>
        </div>
        <div className="not-found__plan span-6">
          <FloorPlan lights={LIGHTS} roomNames={t.dashboard.rooms} missing="bath" title={n.planAlt} />
          <p className="not-found__room mono" aria-hidden="true">
            ? · 0,00 m²
          </p>
        </div>
      </div>
    </div>
  );
}
