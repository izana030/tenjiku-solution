import type { CSSProperties } from 'react';
import { PLAN_H, PLAN_W } from '../data/home';

/** Percentage box for a rectangle in plan units (viewBox 400 × 260). */
export function planBox(x: number, y: number, w: number, h: number): CSSProperties {
  return {
    left: `${(x / PLAN_W) * 100}%`,
    top: `${(y / PLAN_H) * 100}%`,
    width: `${(w / PLAN_W) * 100}%`,
    height: `${(h / PLAN_H) * 100}%`,
  };
}

/** Percentage point for a position in plan units. */
export function planPoint(x: number, y: number): CSSProperties {
  return { left: `${(x / PLAN_W) * 100}%`, top: `${(y / PLAN_H) * 100}%` };
}
