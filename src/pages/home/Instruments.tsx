import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { AppWindow, DoorClosed, Footprints, Minus, Plus, ShieldCheck, ShieldOff } from 'lucide-react';
import { useI18n } from '../../i18n/context';
import { EnergyChart } from '../../components/EnergyChart';
import { SAMPLE_DAY_KWH } from '../../data/home';

/* Working instruments for the four systems, set on renders of the project's own 3D interiors. */

const IMG = '/images/features/';

function Media({ src, alt, ratio, children, className }: { src: string; alt: string; ratio: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={['instrument__media', className].filter(Boolean).join(' ')} style={{ aspectRatio: ratio }}>
      <img src={`${IMG}${src}.webp`} srcSet={`${IMG}${src}-800.webp 800w, ${IMG}${src}.webp 1200w`} sizes="(min-width: 75rem) 600px, 100vw" alt={alt} width={1200} height={900} loading="lazy" decoding="async" />
      {children}
    </div>
  );
}

export function LightingInstrument() {
  const { t } = useI18n();
  const id = useId();
  const [level, setLevel] = useState(70);
  const f = t.home.features.lighting;
  return (
    <div className="instrument instrument--lighting">
      <Media src="lighting-off" alt={f.imageAlt} ratio="4 / 3">
        {/* the lit render fades in with brightness: what you set is what the room shows */}
        <img
          className="instrument__lit"
          src={`${IMG}lighting-on.webp`}
          srcSet={`${IMG}lighting-on-800.webp 800w, ${IMG}lighting-on.webp 1200w`}
          sizes="(min-width: 75rem) 600px, 100vw"
          alt=""
          width={1200}
          height={900}
          loading="lazy"
          decoding="async"
          style={{ opacity: level / 100 }}
        />
      </Media>
      <div className="instrument__control">
        <label htmlFor={`${id}-r`} className="instrument__label">
          {f.demoLabel}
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
          step={1}
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
          style={{ '--fill': `${level}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}

const T_MIN = 16;
const T_MAX = 28;
const START = 150; // degrees, lower-left (SVG y points down, so angles grow clockwise)
const SWEEP = 240;

const polar = (a: number, r: number): [number, number] => {
  const rad = (a * Math.PI) / 180;
  return [100 + r * Math.cos(rad), 100 + r * Math.sin(rad)];
};
const arcPath = (a0: number, a1: number, r: number) => {
  const [x0, y0] = polar(a0, r);
  const [x1, y1] = polar(a1, r);
  return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
const clamp = (v: number) => Math.min(T_MAX, Math.max(T_MIN, Math.round(v * 2) / 2));

export function ClimateInstrument() {
  const { t, lang } = useI18n();
  const fc = t.home.features.climate;
  const [target, setTarget] = useState(22);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const fmt = (v: number) => v.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', { minimumFractionDigits: 1 });

  const angle = START + (SWEEP * (target - T_MIN)) / (T_MAX - T_MIN);
  const [kx, ky] = polar(angle, 80);

  /** Pointer position → temperature along the arc. Returns null outside the ring. */
  const valueAt = (e: PointerEvent<SVGSVGElement>, requireRing: boolean) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const box = svg.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 200 - 100;
    const y = ((e.clientY - box.top) / box.height) * 200 - 100;
    const dist = Math.hypot(x, y);
    if (requireRing && (dist < 52 || dist > 104)) return null;
    const a = (Math.atan2(y, x) * 180) / Math.PI;
    let rel = (a - START + 720) % 360;
    if (rel > SWEEP) rel = rel > SWEEP + (360 - SWEEP) / 2 ? 0 : SWEEP; // dead zone snaps to the nearer end
    return clamp(T_MIN + (rel / SWEEP) * (T_MAX - T_MIN));
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const v = valueAt(e, true);
    if (v === null) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setTarget(v);
    svgRef.current?.querySelector<SVGElement>('.dial__knob-hit')?.focus({ preventScroll: true });
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const v = valueAt(e, false);
    if (v !== null) setTarget(v);
  };
  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };
  const onKey = (e: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5, PageUp: 2, PageDown: -2 };
    if (e.key in steps) {
      e.preventDefault();
      setTarget((v) => clamp(v + steps[e.key]));
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setTarget(e.key === 'Home' ? T_MIN : T_MAX);
    }
  };

  return (
    <div className="instrument instrument--climate">
      <Media src="climate" alt={fc.imageAlt} ratio="1 / 1" className="instrument__media--climate">
        <div className={`dial${dragging ? ' is-dragging' : ''}`}>
          <svg
            ref={svgRef}
            viewBox="0 0 200 200"
            className="dial__svg"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <path d={arcPath(START, START + SWEEP, 80)} className="dial__track" />
            <path d={arcPath(START, Math.max(angle, START + 0.01), 80)} className="dial__fill" />
            {Array.from({ length: 13 }, (_, i) => {
              const a = START + (SWEEP / 12) * i;
              const [x0, y0] = polar(a, 91);
              const [x1, y1] = polar(a, i % 3 === 0 ? 97 : 95);
              return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} className="dial__tick" />;
            })}
            <circle cx={kx} cy={ky} r="9" className="dial__knob" />
            <circle
              cx={kx}
              cy={ky}
              r="20"
              className="dial__knob-hit"
              tabIndex={0}
              role="slider"
              aria-label={fc.demoLabel}
              aria-valuemin={T_MIN}
              aria-valuemax={T_MAX}
              aria-valuenow={target}
              aria-valuetext={`${fmt(target)} °C`}
              onKeyDown={onKey}
            />
          </svg>
          <div className="dial__readout" aria-hidden="true">
            <span className="dial__label">{fc.demoLabel}</span>
            <span className="dial__value tabular">
              {fmt(target)}
              <span className="dial__unit">°C</span>
            </span>
            <span className="dial__now">
              {fc.current} {fmt(21)} °C
            </span>
          </div>
        </div>
      </Media>
      <div className="instrument__steppers">
        <button type="button" className="stepper" aria-label={fc.decrease} disabled={target <= T_MIN} onClick={() => setTarget((v) => clamp(v - 0.5))}>
          <Minus aria-hidden="true" />
        </button>
        <p className="instrument__hint">{fc.dragHint}</p>
        <button type="button" className="stepper" aria-label={fc.increase} disabled={target >= T_MAX} onClick={() => setTarget((v) => clamp(v + 0.5))}>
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
      <Media src="energy" alt={fe.imageAlt} ratio="16 / 9" />
      <div className="instrument__head">
        <span className="instrument__label">{fe.demoLabel}</span>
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
      <Media src="security" alt={fs.imageAlt} ratio="4 / 3">
        <span className="security-badge" aria-hidden="true">
          {armed ? <ShieldCheck size={16} /> : <ShieldOff size={16} />}
          {armed ? fs.armed : fs.disarmed}
        </span>
      </Media>
      <div className="instrument__head">
        <span className="instrument__label">{fs.demoLabel}</span>
        <span className="security-state" role="status">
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
