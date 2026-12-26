import { useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { ArrowRight, Check, Cpu, Hand, Radar, SlidersHorizontal, Zap } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { useI18n } from '../i18n/context';
import { Button } from '../components/Button';
import { Reveal } from '../components/Reveal';
import { FloorPlan } from '../components/FloorPlan';
import { HeroScene } from './home/HeroScene';
import { ClimateInstrument, EnergyInstrument, LightingInstrument, SecurityInstrument } from './home/Instruments';
import { readStoredSceneMode } from '../state/dashboardStore';
import type { SceneMode } from '../three/types';
import type { RoomLights } from '../data/home';
import './Home.css';

const CTA_LIGHTS: RoomLights = {
  living: { on: true, brightness: 80 },
  kitchen: { on: true, brightness: 60 },
  bath: { on: false, brightness: 50 },
  office: { on: false, brightness: 50 },
  hall: { on: true, brightness: 35 },
  bedroom: { on: false, brightness: 40 },
};

const MODES: SceneMode[] = ['home', 'night', 'off'];

export default function Home() {
  useSeo('home');
  const { t, href } = useI18n();
  const reduce = usePrefersReducedMotion();
  const coarse = useMediaQuery('(pointer: coarse)');
  const [mode, setMode] = useState<SceneMode>(() => readStoredSceneMode());
  const h = t.home;

  const features = [
    { key: 'lighting', data: h.features.lighting, Instrument: LightingInstrument },
    { key: 'climate', data: h.features.climate, Instrument: ClimateInstrument },
    { key: 'energy', data: h.features.energy, Instrument: EnergyInstrument },
    { key: 'security', data: h.features.security, Instrument: SecurityInstrument },
  ] as const;

  const stepIcons = [Radar, Cpu, Zap, SlidersHorizontal];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero" aria-labelledby="hero-title">
        <HeroScene mode={mode} reducedMotion={reduce} />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="container hero__content grid">
          <div className="hero__copy span-7">
            <h1 id="hero-title" className="hero__title">
              {h.heroTitle}
            </h1>
            <p className="hero__lead">{h.heroLead}</p>
            <div className="hero__actions">
              <Button to={href('dashboard')} size="lg" icon={<ArrowRight />}>
                {h.ctaPrimary}
              </Button>
              <Button to={href('devices')} size="lg" variant="secondary">
                {h.ctaSecondary}
              </Button>
            </div>
          </div>

          <div className="hero__panel span-4 start-9">
            <div className="segmented" role="radiogroup" aria-label={h.scene.modeGroup}>
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  tabIndex={mode === m ? 0 : -1}
                  className="segmented__opt"
                  onClick={() => setMode(m)}
                  onKeyDown={(e) => {
                    const i = MODES.indexOf(mode);
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                      e.preventDefault();
                      const next = MODES[(i + 1) % MODES.length];
                      setMode(next);
                      (e.currentTarget.parentElement?.children[MODES.indexOf(next)] as HTMLElement)?.focus();
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      const prev = MODES[(i - 1 + MODES.length) % MODES.length];
                      setMode(prev);
                      (e.currentTarget.parentElement?.children[MODES.indexOf(prev)] as HTMLElement)?.focus();
                    }
                  }}
                >
                  <span className={`segmented__dot segmented__dot--${m}`} aria-hidden="true" />
                  {h.scene.modes[m]}
                </button>
              ))}
            </div>
            <p className="hero__mode-desc" aria-live="polite">
              {h.scene.modeDescriptions[mode]}
            </p>
            <p className="hero__hint">
              <Hand size={16} aria-hidden="true" />
              <span>{coarse ? h.scene.hintTouch : h.scene.hint}</span>
            </p>
          </div>
        </div>
      </section>

      {/* ---------- How the system works ---------- */}
      <section className="section systems" aria-labelledby="systems-title">
        <div className="container grid">
          <Reveal className="span-5 systems__head">
            <h2 id="systems-title">{h.systems.title}</h2>
            <p>{h.systems.lead}</p>
          </Reveal>
          <ol className="flow span-7">
            {h.systems.steps.map((step, i) => {
              const Icon = stepIcons[i];
              return (
                <Reveal as="li" key={step.title} className="flow__step" delay={i * 0.08}>
                  <span className="flow__node" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3 className="flow__title">{step.title}</h3>
                    <p className="flow__text">{step.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ---------- Four systems ---------- */}
      <section className="section features" aria-labelledby="features-title">
        <div className="container">
          <div className="section-head">
            <h2 id="features-title">{h.features.title}</h2>
            <p>{h.features.lead}</p>
          </div>

          <div className="feature-rows">
            {features.map(({ key, data, Instrument }, i) => (
              <article key={key} className={`feature grid${i % 2 ? ' feature--flip' : ''}`} aria-labelledby={`f-${key}`}>
                <Reveal className="feature__text span-5">
                  <h3 id={`f-${key}`} className="feature__title">
                    {data.title}
                  </h3>
                  <p className="feature__body">{data.text}</p>
                  <ul className="feature__points">
                    {data.points.map((p) => (
                      <li key={p}>
                        <Check size={16} aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </Reveal>
                <Reveal className="feature__demo span-6" delay={0.08}>
                  <Instrument />
                </Reveal>
              </article>
            ))}
          </div>
          <p className="features__note">{h.features.demoNote}</p>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="section cta" aria-labelledby="cta-title">
        <div className="container">
          <Reveal className="cta__panel grid">
            <div className="span-5 cta__copy">
              <h2 id="cta-title">{h.cta.title}</h2>
              <p>{h.cta.text}</p>
              <Button to={href('dashboard')} size="lg" icon={<ArrowRight />}>
                {h.cta.button}
              </Button>
            </div>
            <div className="span-6 start-7 cta__plan">
              <FloorPlan lights={CTA_LIGHTS} roomNames={t.dashboard.rooms} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
