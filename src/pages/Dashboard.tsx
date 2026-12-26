import { useEffect, useId, useReducer, useState, type CSSProperties } from 'react';
import { AlertTriangle, Blinds, Fan, Lock, Minus, Plug, Plus, RotateCcw, ShieldCheck, type LucideIcon } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useI18n } from '../i18n/context';
import { FloorPlan } from '../components/FloorPlan';
import { EnergyChart } from '../components/EnergyChart';
import { Switch } from '../components/Switch';
import { Button } from '../components/Button';
import { ROOMS, SAMPLE_DAY_KWH, type RoomId } from '../data/home';
import {
  TEMP_MAX,
  TEMP_MIN,
  estimateLoadW,
  loadState,
  reducer,
  saveState,
  type DeviceId,
  type HouseMode,
  type HvacMode,
} from '../state/dashboardStore';
import './Dashboard.css';

const MODES: Exclude<HouseMode, 'custom'>[] = ['home', 'night', 'away'];
const HVAC: HvacMode[] = ['heat', 'cool', 'auto', 'off'];
const DEVICE_ICONS: Record<DeviceId, LucideIcon> = {
  lock: Lock,
  alarm: ShieldCheck,
  blinds: Blinds,
  purifier: Fan,
  plug: Plug,
};

export default function Dashboard() {
  useSeo('dashboard');
  const { t, lang } = useI18n();
  const d = t.dashboard;
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [notice, setNotice] = useState('');
  const [hour] = useState(() => new Date().getHours());
  const ids = useId();

  // Persist every change of the simulation in this browser.
  useEffect(() => saveState(state), [state]);

  // Room temperature drifts toward the target while the panel is open.
  useEffect(() => {
    const timer = window.setInterval(() => dispatch({ type: 'tick' }), 2000);
    return () => window.clearInterval(timer);
  }, []);

  const fmt1 = (v: number) => v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fmt2 = (v: number) => v.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const loadW = estimateLoadW(state);
  const energy = SAMPLE_DAY_KWH.map((v, i) => (i === hour ? loadW / 1000 : v));
  const todayKwh = energy.slice(0, hour + 1).reduce((a, b) => a + b, 0);
  const peakHour = energy.indexOf(Math.max(...energy));
  const litCount = ROOMS.filter((r) => state.lights[r.id].on).length;

  const { current, target, hvac } = state.thermostat;
  const climateStatus =
    hvac === 'off' ? d.climate.idle : Math.abs(target - current) < 0.1 ? d.climate.holding : d.climate.reaching;

  const deviceState = (id: DeviceId, on: boolean) => {
    const v = d.devices;
    switch (id) {
      case 'lock':
        return on ? v.locked : v.unlocked;
      case 'alarm':
        return on ? v.armed : v.disarmed;
      case 'blinds':
        return on ? v.open : v.closed;
      case 'purifier':
        return on ? v.running : v.stopped;
      case 'plug':
        return on ? t.common.on : t.common.off;
    }
  };

  const reset = () => {
    dispatch({ type: 'reset' });
    setNotice(d.resetDone);
    window.setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="container dashboard">
      <header className="page-head dashboard__head">
        <h1>{d.title}</h1>
        <p>{d.lead}</p>
      </header>

      <div className="demo-note dashboard__note" role="note">
        <AlertTriangle size={18} aria-hidden="true" />
        <p>
          <strong>{d.demoNoteTitle}</strong> {d.demoNote}
        </p>
      </div>

      {/* ---------- Mode bar ---------- */}
      <section className="panel modebar" aria-labelledby={`${ids}-mode`}>
        <div className="modebar__main">
          <h2 id={`${ids}-mode`} className="panel__title">
            {d.modes.label}
          </h2>
          <div className="mode-buttons" role="group" aria-labelledby={`${ids}-mode`}>
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className={`mode-btn mode-btn--${m}`}
                aria-pressed={state.mode === m}
                onClick={() => dispatch({ type: 'mode', mode: m })}
              >
                <span className="mode-btn__dot" aria-hidden="true" />
                {d.modes[m]}
              </button>
            ))}
            {state.mode === 'custom' && <span className="mode-custom">{d.modes.custom}</span>}
          </div>
          <p className="modebar__desc" aria-live="polite">
            {d.modes.descriptions[state.mode]}
          </p>
        </div>
        <div className="modebar__side">
          <Button variant="ghost" icon={<RotateCcw />} iconPosition="start" onClick={reset}>
            {d.reset}
          </Button>
          <p className="modebar__saved" role="status">
            {notice || d.saved}
          </p>
        </div>
      </section>

      <div className="grid dashboard__grid">
        {/* ---------- Floor plan ---------- */}
        <section className="panel span-7" aria-labelledby={`${ids}-plan`}>
          <div className="panel__head">
            <h2 id={`${ids}-plan`} className="panel__title">
              {d.plan.title}
            </h2>
            <p className="panel__meta" aria-live="polite">
              {d.plan.lightsOn(litCount, ROOMS.length)}
            </p>
          </div>
          <p className="panel__hint">{d.plan.hint}</p>
          <FloorPlan
            lights={state.lights}
            roomNames={d.rooms}
            interactive
            onToggle={(id) => dispatch({ type: 'toggleRoom', id })}
            toggleLabel={d.plan.label}
          />
        </section>

        {/* ---------- Lights list ---------- */}
        <section className="panel span-5" aria-labelledby={`${ids}-lights`}>
          <div className="panel__head">
            <h2 id={`${ids}-lights`} className="panel__title">
              {d.lights.title}
            </h2>
            <div className="panel__actions">
              <button type="button" className="text-btn" onClick={() => dispatch({ type: 'allLights', on: true })}>
                {d.lights.allOn}
              </button>
              <button type="button" className="text-btn" onClick={() => dispatch({ type: 'allLights', on: false })}>
                {d.lights.allOff}
              </button>
            </div>
          </div>
          <ul className="light-list">
            {ROOMS.map((r) => {
              const l = state.lights[r.id];
              const name = d.rooms[r.id as RoomId];
              const rangeId = `${ids}-r-${r.id}`;
              return (
                <li key={r.id} className={`light-row${l.on ? ' is-on' : ''}`}>
                  <div className="light-row__top">
                    <span className="light-row__name">{name}</span>
                    <Switch
                      checked={l.on}
                      onChange={() => dispatch({ type: 'toggleRoom', id: r.id })}
                      label={name}
                      stateText={l.on ? t.common.on : t.common.off}
                      tone="lamp"
                    />
                  </div>
                  <div className="light-row__dim">
                    <label htmlFor={rangeId} className="visually-hidden">
                      {d.lights.brightness(name)}
                    </label>
                    <input
                      id={rangeId}
                      type="range"
                      className="range"
                      min={10}
                      max={100}
                      step={5}
                      value={l.brightness}
                      onChange={(e) => dispatch({ type: 'brightness', id: r.id, value: Number(e.target.value) })}
                      style={{ '--fill': `${((l.brightness - 10) / 90) * 100}%` } as CSSProperties}
                    />
                    <span className="light-row__pct mono tabular">{l.brightness}%</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- Thermostat ---------- */}
        <section className="panel span-5 thermo" aria-labelledby={`${ids}-climate`}>
          <div className="panel__head">
            <h2 id={`${ids}-climate`} className="panel__title">
              {d.climate.title}
            </h2>
            <p className="panel__meta">{climateStatus}</p>
          </div>
          <div className="thermo__readouts">
            <div>
              <p className="thermo__label">{d.climate.current}</p>
              <p className="thermo__current tabular">
                {fmt1(current)}
                <span>°C</span>
              </p>
            </div>
            <div className="thermo__target">
              <p className="thermo__label" id={`${ids}-target`}>
                {d.climate.target}
              </p>
              <div className="thermo__stepper">
                <button
                  type="button"
                  className="stepper"
                  aria-label={d.climate.decrease}
                  disabled={target <= TEMP_MIN}
                  onClick={() => dispatch({ type: 'target', value: target - 0.5 })}
                >
                  <Minus aria-hidden="true" />
                </button>
                <output className="thermo__value tabular" aria-labelledby={`${ids}-target`} aria-live="polite">
                  {fmt1(target)} °C
                </output>
                <button
                  type="button"
                  className="stepper"
                  aria-label={d.climate.increase}
                  disabled={target >= TEMP_MAX}
                  onClick={() => dispatch({ type: 'target', value: target + 0.5 })}
                >
                  <Plus aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          <div className="thermo__bar" aria-hidden="true">
            <span className="thermo__bar-fill" style={{ width: `${((target - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * 100}%` }} />
            <span className="thermo__bar-now" style={{ left: `${((current - TEMP_MIN) / (TEMP_MAX - TEMP_MIN)) * 100}%` }} />
          </div>
          <div className="thermo__scale mono" aria-hidden="true">
            <span>{TEMP_MIN}°</span>
            <span>{TEMP_MAX}°</span>
          </div>
          <fieldset className="hvac">
            <legend className="thermo__label">{d.climate.mode}</legend>
            <div className="hvac__opts">
              {HVAC.map((h) => (
                <label key={h} className="hvac__opt">
                  <input
                    type="radio"
                    name={`${ids}-hvac`}
                    value={h}
                    checked={hvac === h}
                    onChange={() => dispatch({ type: 'hvac', value: h })}
                  />
                  <span>{d.climate.hvac[h]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        {/* ---------- Devices ---------- */}
        <section className="panel span-7" aria-labelledby={`${ids}-devices`}>
          <div className="panel__head">
            <h2 id={`${ids}-devices`} className="panel__title">
              {d.devices.title}
            </h2>
          </div>
          <ul className="device-rows">
            {(Object.keys(DEVICE_ICONS) as DeviceId[]).map((id) => {
              const Icon = DEVICE_ICONS[id];
              const on = state.devices[id];
              return (
                <li key={id} className={`device-row${on ? ' is-on' : ''}`}>
                  <span className="device-row__icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="device-row__name">{d.devices[id]}</span>
                  <Switch
                    checked={on}
                    onChange={() => dispatch({ type: 'device', id })}
                    label={d.devices[id]}
                    stateText={deviceState(id, on)}
                    tone={id === 'lock' || id === 'alarm' ? 'violet' : 'cyan'}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- Energy ---------- */}
        <section className="panel energy" aria-labelledby={`${ids}-energy`}>
          <div className="panel__head">
            <h2 id={`${ids}-energy`} className="panel__title">
              {d.energy.title}
            </h2>
            <span className="tag">{d.energy.sample}</span>
          </div>
          <p className="panel__hint">{d.energy.lead}</p>
          <div className="energy__layout">
            <dl className="energy__stats">
              <div>
                <dt>{d.energy.now}</dt>
                <dd className="tabular">
                  {fmt2(loadW / 1000)} <span>kW</span>
                </dd>
              </div>
              <div>
                <dt>{d.energy.today}</dt>
                <dd className="tabular">
                  {fmt1(todayKwh)} <span>kWh</span>
                </dd>
              </div>
              <div>
                <dt>{d.energy.peak}</dt>
                <dd className="tabular">{String(peakHour).padStart(2, '0')}:00</dd>
              </div>
            </dl>
            <div className="energy__chart">
              <EnergyChart
                data={energy}
                highlight={hour}
                highlightLabel={d.energy.nowShort}
                label={d.energy.chartLabel}
                hourLabel={d.energy.hour}
                tableLabel={d.energy.table}
                locale={locale}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
