import { useCallback, useEffect, useId, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Info } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useI18n } from '../i18n/context';
import { DEVICES, type DeviceCategory } from '../data/devices';
import { DeviceCard } from '../components/DeviceCard';
import { DeviceDetail } from './devices/DeviceDetail';
import './Devices.css';

const FILTERS: (DeviceCategory | 'all')[] = ['all', 'lighting', 'climate', 'energy', 'sensors'];
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Devices() {
  useSeo('devices');
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const isDesktop = useMediaQuery('(min-width: 75rem)');
  const [params, setParams] = useSearchParams();
  const headingId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const detailHeadingRef = useRef<HTMLHeadingElement>(null);

  const categoryParam = params.get('category');
  const category = (FILTERS as string[]).includes(categoryParam ?? '') ? (categoryParam as DeviceCategory | 'all') : 'all';
  const filtered = category === 'all' ? DEVICES : DEVICES.filter((d) => d.category === category);

  const requested = filtered.find((d) => d.id === params.get('device'));
  // Desktop always shows a device in the aside; mobile opens the sheet only on request.
  const selected = requested ?? (isDesktop ? filtered[0] : undefined);
  const sheetOpen = !isDesktop && !!requested;

  const update = useCallback(
    (next: { category?: string; device?: string | null }) => {
      const p = new URLSearchParams(params);
      if (next.category !== undefined) {
        if (next.category === 'all') p.delete('category');
        else p.set('category', next.category);
      }
      if (next.device !== undefined) {
        if (next.device) p.set('device', next.device);
        else p.delete('device');
      }
      setParams(p, { replace: true, preventScrollReset: true });
    },
    [params, setParams],
  );

  const select = (id: string, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    update({ device: id });
    if (isDesktop) requestAnimationFrame(() => detailHeadingRef.current?.focus({ preventScroll: true }));
  };

  const closeSheet = useCallback(() => {
    update({ device: null });
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, [update]);

  // Mobile sheet: scroll lock, focus into the dialog, trap Tab, close on Esc.
  useEffect(() => {
    if (!sheetOpen) return;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => detailHeadingRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSheet();
        return;
      }
      const sheet = sheetRef.current;
      if (e.key !== 'Tab' || !sheet) return;
      const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === detailHeadingRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('is-locked');
      document.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen, closeSheet]);

  return (
    <div className="container devices-page">
      <header className="page-head">
        <h1>{t.devices.title}</h1>
        <p>{t.devices.lead}</p>
        <p className="devices-page__note">
          <Info size={16} aria-hidden="true" />
          {t.devices.conceptNote}
        </p>
      </header>

      <div className="devices-toolbar">
        <div className="filters" role="group" aria-label={t.devices.filterLabel}>
          {FILTERS.map((f) => {
            const count = f === 'all' ? DEVICES.length : DEVICES.filter((d) => d.category === f).length;
            return (
              <button
                key={f}
                type="button"
                className="filter"
                aria-pressed={category === f}
                onClick={() => update({ category: f, device: null })}
              >
                {t.devices.categories[f]}
                <span className="filter__count tabular" aria-hidden="true">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <p className="devices-toolbar__count" role="status" aria-live="polite">
          {t.devices.count(filtered.length)}
        </p>
      </div>

      <div className="grid devices-layout">
        <ul className="device-grid span-8">
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.map((d) => (
              <motion.li
                key={d.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <DeviceCard device={d} selected={selected?.id === d.id} onSelect={select} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {isDesktop && (
          <aside id="device-detail" className="device-aside span-4" aria-label={t.devices.detail.title}>
            <p className="device-aside__bar" aria-hidden="true">
              <span className="device-aside__dot" />
              {t.devices.detail.title}
            </p>
            {selected ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selected.id}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                  <DeviceDetail device={selected} headingId={headingId} ref={detailHeadingRef} />
                </motion.div>
              </AnimatePresence>
            ) : (
              <p className="device-aside__empty">{t.devices.detail.empty}</p>
            )}
          </aside>
        )}
      </div>

      <AnimatePresence>
        {sheetOpen && selected && (
          <motion.div
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={closeSheet}
          >
            <motion.div
              ref={sheetRef}
              id="device-detail"
              className="sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby={headingId}
              initial={reduce ? { opacity: 0 } : { y: '100%' }}
              animate={reduce ? { opacity: 1 } : { y: 0 }}
              exit={reduce ? { opacity: 0 } : { y: '100%' }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="sheet__grip" aria-hidden="true" />
              <DeviceDetail device={selected} headingId={headingId} ref={detailHeadingRef} onClose={closeSheet} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
