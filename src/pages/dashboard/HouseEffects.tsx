import { Lock, LockOpen, ShieldCheck } from 'lucide-react';
import { planBox, planPoint } from '../../components/planBox';
import { airflowOf, type DashboardState } from '../../state/dashboardStore';
import './HouseEffects.css';

/* Fixture positions in plan units (match the floor plan render). */
const DOOR = { x: 232, y: 250, w: 30 };
const WINDOW = { x: 40, y: 13, w: 130 };
const PURIFIER = { x: 185, y: 110 };
const LAMP = { x: 112, y: 232 };
const VENTS = [
  { x: 60, y: 30, room: 'living' },
  { x: 150, y: 175, room: 'office' },
  { x: 362, y: 210, room: 'bedroom' },
];

/** Visual consequences of the device switches, drawn on the floor plan. */
export function HouseEffects({ state }: { state: DashboardState }) {
  const { lock, alarm, blinds, purifier, plug } = state.devices;
  const air = airflowOf(state);

  return (
    <>
      {/* security alarm: perimeter of the house */}
      <div className={`fx-alarm${alarm ? ' is-on' : ''}`} style={planBox(8, 8, 384, 244)}>
        <span className="fx-alarm__badge" style={{ right: '1.5%', top: '2.5%' }}>
          <ShieldCheck size={14} />
        </span>
      </div>

      {/* living room blinds: two panels close toward the middle of the window */}
      <div className={`fx-blinds${blinds ? '' : ' is-closed'}`} style={planBox(WINDOW.x, WINDOW.y, WINDOW.w, 7)}>
        <span className="fx-blinds__panel fx-blinds__panel--left" />
        <span className="fx-blinds__panel fx-blinds__panel--right" />
      </div>
      <div className={`fx-shade${blinds ? '' : ' is-on'}`} style={planBox(10, 10, 190, 140)} />

      {/* front door lock */}
      <div className={`fx-bolt${lock ? ' is-locked' : ''}`} style={planBox(DOOR.x + 2, DOOR.y - 3, DOOR.w - 4, 6)} />
      <span className={`fx-lock${lock ? ' is-locked' : ''}`} style={planPoint(DOOR.x + DOOR.w / 2, DOOR.y - 16)}>
        {lock ? <Lock size={14} /> : <LockOpen size={14} />}
      </span>

      {/* air purifier */}
      <span className={`fx-purifier${purifier ? ' is-on' : ''}`} style={planPoint(PURIFIER.x, PURIFIER.y)}>
        <i />
        <i />
        <i />
      </span>

      {/* desk lamp on the switched plug */}
      <span className={`fx-lamp${plug ? ' is-on' : ''}`} style={planPoint(LAMP.x, LAMP.y)} />

      {/* thermostat airflow from the vents */}
      {VENTS.map((v) => (
        <span key={v.room} className={`fx-vent${air ? ` is-${air}` : ''}`} style={planPoint(v.x, v.y)}>
          <svg viewBox="0 0 60 60">
            <path d="M8 22c8-6 14 6 22 0s14 6 22 0" />
            <path d="M8 32c8-6 14 6 22 0s14 6 22 0" />
            <path d="M8 42c8-6 14 6 22 0s14 6 22 0" />
          </svg>
        </span>
      ))}
    </>
  );
}
