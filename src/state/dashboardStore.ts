/*
 * Smart home SIMULATION state. Nothing here talks to a real device.
 * Persisted in localStorage so the visitor's setup survives a reload.
 */
import { ROOMS, type RoomId, type RoomLights } from '../data/home';
import type { SceneMode } from '../three/types';

export type HouseMode = 'home' | 'night' | 'away' | 'custom';
export type HvacMode = 'heat' | 'cool' | 'auto' | 'off';
export type DeviceId = 'lock' | 'alarm' | 'blinds' | 'purifier' | 'plug';

export interface DashboardState {
  mode: HouseMode;
  lights: RoomLights;
  thermostat: { target: number; current: number; hvac: HvacMode };
  /** true = locked / armed / open / running / on */
  devices: Record<DeviceId, boolean>;
}

export const STORAGE_KEY = 'tenjiku.dashboard.v1';
export const TEMP_MIN = 16;
export const TEMP_MAX = 28;

const lights = (on: RoomId[], dim: Partial<Record<RoomId, number>> = {}): RoomLights =>
  Object.fromEntries(
    ROOMS.map((r) => [r.id, { on: on.includes(r.id), brightness: dim[r.id] ?? 80 }]),
  ) as RoomLights;

type Preset = Omit<DashboardState, 'mode' | 'thermostat'> & { target: number; hvac: HvacMode };

export const PRESETS: Record<Exclude<HouseMode, 'custom'>, Preset> = {
  home: {
    lights: lights(['living', 'kitchen', 'hall'], { hall: 50 }),
    target: 22,
    hvac: 'auto',
    devices: { lock: false, alarm: false, blinds: true, purifier: true, plug: true },
  },
  night: {
    lights: lights(['bedroom'], { bedroom: 25 }),
    target: 19.5,
    hvac: 'heat',
    devices: { lock: true, alarm: true, blinds: false, purifier: true, plug: false },
  },
  away: {
    lights: lights([]),
    target: 17,
    hvac: 'heat',
    devices: { lock: true, alarm: true, blinds: false, purifier: false, plug: false },
  },
};

function applyPreset(mode: Exclude<HouseMode, 'custom'>, current: number): DashboardState {
  const p = PRESETS[mode];
  return {
    mode,
    lights: structuredClone(p.lights),
    thermostat: { target: p.target, current, hvac: p.hvac },
    devices: { ...p.devices },
  };
}

export function defaultState(): DashboardState {
  return applyPreset('home', 21);
}

export type Action =
  | { type: 'mode'; mode: Exclude<HouseMode, 'custom'> }
  | { type: 'toggleRoom'; id: RoomId }
  | { type: 'brightness'; id: RoomId; value: number }
  | { type: 'allLights'; on: boolean }
  | { type: 'target'; value: number }
  | { type: 'hvac'; value: HvacMode }
  | { type: 'device'; id: DeviceId }
  | { type: 'tick' }
  | { type: 'reset' };

const clampTemp = (v: number) => Math.min(TEMP_MAX, Math.max(TEMP_MIN, Math.round(v * 2) / 2));

export function reducer(state: DashboardState, action: Action): DashboardState {
  switch (action.type) {
    case 'mode':
      return applyPreset(action.mode, state.thermostat.current);
    case 'toggleRoom': {
      const room = state.lights[action.id];
      return { ...state, mode: 'custom', lights: { ...state.lights, [action.id]: { ...room, on: !room.on } } };
    }
    case 'brightness':
      return {
        ...state,
        mode: 'custom',
        lights: { ...state.lights, [action.id]: { on: true, brightness: Math.min(100, Math.max(10, action.value)) } },
      };
    case 'allLights':
      return {
        ...state,
        mode: 'custom',
        lights: Object.fromEntries(
          Object.entries(state.lights).map(([id, l]) => [id, { ...l, on: action.on }]),
        ) as RoomLights,
      };
    case 'target':
      return { ...state, mode: 'custom', thermostat: { ...state.thermostat, target: clampTemp(action.value) } };
    case 'hvac':
      return { ...state, mode: 'custom', thermostat: { ...state.thermostat, hvac: action.value } };
    case 'device':
      return { ...state, mode: 'custom', devices: { ...state.devices, [action.id]: !state.devices[action.id] } };
    case 'tick': {
      // Room temperature drifts toward the target while the thermostat works.
      const { current, target, hvac } = state.thermostat;
      if (hvac === 'off') return state;
      const diff = target - current;
      const canMove = hvac === 'auto' || (hvac === 'heat' && diff > 0) || (hvac === 'cool' && diff < 0);
      if (!canMove || Math.abs(diff) < 0.05) return state;
      const step = Math.sign(diff) * Math.min(0.1, Math.abs(diff));
      return { ...state, thermostat: { ...state.thermostat, current: Math.round((current + step) * 10) / 10 } };
    }
    case 'reset':
      return defaultState();
  }
}

export type Airflow = 'heat' | 'cool' | null;

/** Which way air is moving right now, derived from the thermostat state. */
export function airflowOf(s: DashboardState): Airflow {
  const { hvac, target, current } = s.thermostat;
  const diff = target - current;
  if (hvac === 'off' || Math.abs(diff) < 0.05) return null;
  if (hvac === 'heat') return diff > 0 ? 'heat' : null;
  if (hvac === 'cool') return diff < 0 ? 'cool' : null;
  return diff > 0 ? 'heat' : 'cool';
}

/** Estimated live load in watts, from the simulated device states. */
export function estimateLoadW(s: DashboardState): number {
  const base = 210; // fridge, router, standby
  const lightsW = Object.values(s.lights).reduce((sum, l) => sum + (l.on ? 4 + (l.brightness / 100) * 10 : 0), 0);
  const { current, target, hvac } = s.thermostat;
  const working = hvac !== 'off' && Math.abs(target - current) >= 0.1;
  const hvacW = hvac === 'off' ? 0 : working ? 650 : 90;
  const d = s.devices;
  return Math.round(base + lightsW + hvacW + (d.purifier ? 35 : 0) + (d.plug ? 65 : 0) + (d.alarm ? 6 : 0));
}

function isValid(v: unknown): v is DashboardState {
  if (!v || typeof v !== 'object') return false;
  const s = v as DashboardState;
  return (
    ['home', 'night', 'away', 'custom'].includes(s.mode) &&
    !!s.lights &&
    ROOMS.every((r) => typeof s.lights[r.id]?.on === 'boolean' && typeof s.lights[r.id]?.brightness === 'number') &&
    typeof s.thermostat?.target === 'number' &&
    typeof s.thermostat?.current === 'number' &&
    ['heat', 'cool', 'auto', 'off'].includes(s.thermostat?.hvac) &&
    !!s.devices &&
    (['lock', 'alarm', 'blinds', 'purifier', 'plug'] as const).every((k) => typeof s.devices[k] === 'boolean')
  );
}

export function loadState(): DashboardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(s: DashboardState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: the simulation keeps working in memory */
  }
}

/** The homepage 3D scene opens in the mode the visitor last used in the panel. */
export function readStoredSceneMode(): SceneMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 'home';
    const mode = (JSON.parse(raw) as { mode?: string }).mode;
    if (mode === 'night') return 'night';
    if (mode === 'away') return 'off';
    return 'home';
  } catch {
    return 'home';
  }
}
