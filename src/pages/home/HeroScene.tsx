import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';
import { hasWebGL } from '../../three/webgl';
import type { SceneMode } from '../../three/types';
import { useI18n } from '../../i18n/context';

const HouseScene = lazy(() => import('../../three/HouseScene'));

interface HeroSceneProps {
  mode: SceneMode;
  reducedMotion: boolean;
}

type Connection = { saveData?: boolean };

/**
 * Hero stage: a still poster (also the no-WebGL alternative) with the interactive
 * 3D scene loaded after the page is idle. Rendering pauses when off-screen.
 */
export function HeroScene({ mode, reducedMotion }: HeroSceneProps) {
  const { t } = useI18n();
  const stageRef = useRef<HTMLDivElement>(null);
  const [webgl] = useState(() => hasWebGL());
  const [saveData] = useState(() => !!(navigator as Navigator & { connection?: Connection }).connection?.saveData);
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  // Load the 3D chunk once the browser is idle, unless the user asked to save data.
  useEffect(() => {
    if (!webgl || saveData) return;
    let cancelled = false;
    const start = () => !cancelled && setRequested(true);
    const idle = (cb: () => void) =>
      'requestIdleCallback' in window ? window.requestIdleCallback(cb, { timeout: 2500 }) : globalThis.setTimeout(cb, 1200);
    const onLoad = () => idle(start);
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', onLoad);
    };
  }, [webgl, saveData]);

  // Pause rendering when the stage leaves the viewport.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={stageRef} className={`hero-stage${ready ? ' is-ready' : ''}`}>
      <picture className="hero-stage__poster">
        <img
          src="/images/hero-house-1440.webp"
          srcSet="/images/hero-house-800.webp 800w, /images/hero-house-1440.webp 1440w, /images/hero-house-2000.webp 2000w"
          sizes="100vw"
          width={1440}
          height={900}
          alt={t.home.scene.alt}
          fetchPriority="high"
          decoding="async"
        />
      </picture>

      {requested && (
        <div
          className="hero-stage__canvas"
          role="img"
          aria-label={`${t.home.scene.label}. ${t.home.scene.alt}`}
        >
          <Suspense fallback={null}>
            <HouseScene
              mode={mode}
              active={visible}
              reducedMotion={reducedMotion}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </div>
      )}

      {!webgl && <p className="hero-stage__note">{t.home.scene.fallbackNote}</p>}
      {webgl && saveData && !requested && (
        <div className="hero-stage__load">
          <button type="button" className="btn btn--secondary btn--md" onClick={() => setRequested(true)}>
            <span className="btn__icon" aria-hidden="true">
              <Box />
            </span>
            <span className="btn__label">{t.home.scene.loadButton}</span>
          </button>
          <p>{t.home.scene.loadNote}</p>
        </div>
      )}
    </div>
  );
}
