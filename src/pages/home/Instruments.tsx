import { useId, useState, type CSSProperties } from 'react';
import { DoorClosed, Minus, Plus, Footprints, AppWindow, ShieldCheck, ShieldOff } from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { EnergyChart } from '../../components/EnergyChart';
import { SAMPLE_DAY_KWH } from '../../data/home';

/* Small working instruments that demonstrate each system on the homepage. */

export function LightingInstrument() {
  const { t } = useI18n();
  const id = useId();
  const [level, setLevel] = useState(70);
  const glow = level / 100;
  return (
    <div className="instrument instrument--lighting">
      <svg viewBox="0 0 320 180" className="instrument__room" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}-g`} cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#FCD9A0" stopOpacity={0.9 * glow} />
            <stop offset="60%" stopColor="#FCD9A0" stopOpacity={0.18 * glow} />
            <stop offset="100%" stopColor="#FCD9A0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="8" y="8" width="304" height="164" fill="#0A0F1B" />
        <rect x="8" y="8" width="304" height="164" fill={`url(#${id}-g)`} />
        <g fill="none" stroke={glow > 0.15 ? '#7A6A4F' : '#33415C'} strokeWidth="1.2">
          <rect x="40" y="110" width="150" height="40" rx="6" />
          <rect x="40" y="110" width="150" height="11" rx="4" />
          <rect x="88" y="62" width="58" height="30" rx="4" />
          <circle cx="258" cy="52" r="18" />
          <path d="M224 150h64" />
        </g>
        <rect x="8" y="8" width="304" height="164" fill="none" stroke="#8794AB" strokeWidth="3" />
        <circle cx="160" cy="70" r="6" fill={glow > 0.1 ? '#FCD9A0' : '#0A0F1B'} stroke={glow > 0.1 ? '#FFF4DC' : '#4B5A78'} />
      </svg>
      <div className="instrument__control">
        <label htmlFor={`${id}-r`} className="instrument__label">
          {t.home.features.lighting.demoLabel}
        </label>
        <output htmlFor={`${id}-r`} className="instrument__value mono tabular">
          {level}%
        </output>
        <input
          id={`${id}-r`}
          className="range"
          type="range"
          min={0}
          max={100}
          step={5}
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
          style={{ '--fill': `${level}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}

export function ClimateInstrument() {
  const { t, lang } = useI18n();
  const [target, setTarget] = useState(22);
  const min = 16;
  const max = 28;
  const pct = (target - min) / (max - min);
  // 240° arc gauge
  const start = 150;
  const sweep = 240;
  const angle = start + sweep * pct;
  const polar = (a: number, r: number) => {
    const rad = (a * Math.PI) / 180;
    return [100 + r * Math.cos(rad), 100 + r * Math.sin(rad)];
  };
  const arc = (a0: number, a1: number, r: number) => {
    const [x0, y0] = polar(a0, r);
    const [x1, y1] = polar(a1, r);
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
  };
  const [kx, ky] = polar(angle, 78);
  const fmt = (v: number) => v.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', { minimumFractionDigits: 1 });
  const fc = t.home.features.climate;

  return (
    <div className="instrument instrument--climate">
      <div className="dial">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <path d={arc(start, start + sweep, 78)} className="dial__track" />
          <path d={arc(start, angle, 78)} className="dial__fill" />
          {Array.from({ length: 13 }, (_, i) => {
            const a = start + (sweep / 12) * i;
            const [x0, y0] = polar(a, 90);
            const [x1, y1] = polar(a, i % 3 === 0 ? 98 : 95);
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} className="dial__tick" />;
          })}
          <circle cx={kx} cy={ky} r="7" className="dial__knob" />
        </svg>
        <div className="dial__readout">
          <span className="dial__label">{fc.demoLabel}</span>
          <span className="dial__value tabular" aria-live="polite">
            {fmt(target)}
            <span className="dial__unit">°C</span>
          </span>
          <span className="dial__now">
            {fc.current} {fmt(21)} °C
          </span>
        </div>
      </div>
      <div className="instrument__steppers">
        <button type="button" className="stepper" aria-label={fc.decrease} disabled={target <= min} onClick={() => setTarget((v) => Math.max(min, v - 0.5))}>
          <Minus aria-hidden="true" />
        </button>
        <button type="button" className="stepper" aria-label={fc.increase} disabled={target >= max} onClick={() => setTarget((v) => Math.min(max, v + 0.5))}>
          <Plus aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function EnergyInstrument() {
  const { t, lang } = useI18n();
  const fe = t.home.features.energy;
  return (
    <div className="instrument instrument--energy">
      <div className="instrument__head">
        <span className="instrument__label">{fe.demoLabel}</span>
        <span className="instrument__tag">{fe.sample}</span>
      </div>
      <EnergyChart
        data={SAMPLE_DAY_KWH}
        highlight={20}
        highlightLabel="20:00"
        label={fe.demoLabel}
        hourLabel={t.dashboard.energy.hour}
        compact
        locale={lang === 'tr' ? 'tr-TR' : 'en-US'}
      />
    </div>
  );
}

export function SecurityInstrument() {
  const { t } = useI18n();
  const fs = t.home.features.security;
  const [armed, setArmed] = useState(false);
  const icons = [DoorClosed, AppWindow, Footprints];
  return (
    <div className={`instrument instrument--security${armed ? ' is-armed' : ''}`}>
      <div className="instrument__head">
        <span className="instrument__label">{fs.demoLabel}</span>
        <span className="security-state" role="status">
          {armed ? <ShieldCheck size={16} aria-hidden="true" /> : <ShieldOff size={16} aria-hidden="true" />}
          {armed ? fs.armed : fs.disarmed}
        </span>
      </div>
      <ul className="sensor-list">
        {fs.sensors.map((s, i) => {
          const Icon = icons[i];
          return (
            <li key={s.name} className="sensor-list__item">
              <Icon size={18} aria-hidden="true" />
              <span className="sensor-list__name">{s.name}</span>
              <span className="sensor-list__state">{s.state}</span>
            </li>
          );
        })}
      </ul>
      <button type="button" className={`btn ${armed ? 'btn--secondary' : 'btn--primary'} btn--md`} onClick={() => setArmed((a) => !a)}>
        <span className="btn__label">{armed ? fs.disarm : fs.arm}</span>
      </button>
    </div>
  );
}
