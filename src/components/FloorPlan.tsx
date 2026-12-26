import type { ReactNode } from 'react';
import { Lightbulb, LightbulbOff } from 'lucide-react';
import { PLAN_H, PLAN_W, ROOMS, type RoomId, type RoomLights } from '../data/home';
import { planBox } from './planBox';
import './FloorPlan.css';

interface FloorPlanProps {
  lights: RoomLights;
  roomNames: Record<RoomId, string>;
  /** Renders a toggle button over each room. */
  interactive?: boolean;
  onToggle?: (id: RoomId) => void;
  toggleLabel?: (room: string, on: boolean) => string;
  /** A room drawn as missing (404 page). */
  missing?: RoomId;
  /** Accessible description; without it the plan is decorative. */
  title?: string;
  /** Extra visual layers placed in plan coordinates (device effects). */
  children?: ReactNode;
  loading?: 'eager' | 'lazy';
  className?: string;
}

const SRC = '/images/plan/plan-';
const srcSet = (v: 'base' | 'lit') => `${SRC}${v}-960.webp 960w, ${SRC}${v}.webp 1600w`;
const SIZES = '(min-width: 75rem) 700px, 100vw';

/**
 * Architectural floor plan rendered from the project's own 3D model.
 * The night render is always visible; each room reveals its share of the lit render,
 * clipped to the room, with opacity following that room's brightness.
 */
export function FloorPlan({
  lights,
  roomNames,
  interactive = false,
  onToggle,
  toggleLabel,
  missing,
  title,
  children,
  loading = 'lazy',
  className,
}: FloorPlanProps) {
  return (
    <div
      className={['floorplan', interactive && 'floorplan--interactive', className].filter(Boolean).join(' ')}
      role={title ? 'img' : undefined}
      aria-label={title}
    >
      <img className="floorplan__base" src={`${SRC}base.webp`} srcSet={srcSet('base')} sizes={SIZES} alt="" width={1600} height={1040} loading={loading} decoding="async" />

      {ROOMS.map((r) => {
        const l = lights[r.id];
        const on = l.on && r.id !== missing;
        const inset = `inset(${(r.y / PLAN_H) * 100}% ${((PLAN_W - r.x - r.w) / PLAN_W) * 100}% ${((PLAN_H - r.y - r.h) / PLAN_H) * 100}% ${(r.x / PLAN_W) * 100}%)`;
        return (
          <img
            key={r.id}
            className="floorplan__lit"
            src={`${SRC}lit.webp`}
            srcSet={srcSet('lit')}
            sizes={SIZES}
            alt=""
            width={1600}
            height={1040}
            loading={loading}
            decoding="async"
            style={{ clipPath: inset, opacity: on ? 0.3 + (l.brightness / 100) * 0.7 : 0 }}
          />
        );
      })}

      {missing && (
        <div className="floorplan__missing" style={planBox(...rectOf(missing))} aria-hidden="true">
          <span>?</span>
        </div>
      )}

      {children && (
        <div className="floorplan__layers" aria-hidden="true">
          {children}
        </div>
      )}

      <div className="floorplan__labels" aria-hidden="true">
        {ROOMS.filter((r) => r.id !== missing).map((r) => {
          const on = lights[r.id].on;
          return (
            <span key={r.id} className={`floorplan__label${on ? ' is-on' : ''}`} style={{ left: `${((r.x + 6) / PLAN_W) * 100}%`, top: `${((r.y + r.h - 6) / PLAN_H) * 100}%` }}>
              {interactive && (on ? <Lightbulb size={12} /> : <LightbulbOff size={12} />)}
              {roomNames[r.id]}
            </span>
          );
        })}
      </div>

      {interactive && onToggle && (
        <div className="floorplan__hits">
          {ROOMS.map((r) => {
            const on = lights[r.id].on;
            return (
              <button
                key={r.id}
                type="button"
                className="floorplan__hit"
                aria-pressed={on}
                aria-label={toggleLabel ? toggleLabel(roomNames[r.id], on) : roomNames[r.id]}
                style={planBox(r.x, r.y, r.w, r.h)}
                onClick={() => onToggle(r.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function rectOf(id: RoomId): [number, number, number, number] {
  const r = ROOMS.find((room) => room.id === id)!;
  return [r.x, r.y, r.w, r.h];
}
