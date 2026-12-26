/* Floor plan geometry (SVG viewBox 0 0 400 260) and sample data for the simulation. */

export type RoomId = 'living' | 'kitchen' | 'bath' | 'hall' | 'bedroom' | 'office';

export interface RoomGeometry {
  id: RoomId;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const PLAN_W = 400;
export const PLAN_H = 260;

export const ROOMS: RoomGeometry[] = [
  { id: 'living', x: 10, y: 10, w: 190, h: 140 },
  { id: 'kitchen', x: 200, y: 10, w: 110, h: 100 },
  { id: 'bath', x: 310, y: 10, w: 80, h: 100 },
  { id: 'office', x: 10, y: 150, w: 190, h: 100 },
  { id: 'hall', x: 200, y: 110, w: 80, h: 140 },
  { id: 'bedroom', x: 280, y: 110, w: 110, h: 140 },
];

export interface RoomLight {
  on: boolean;
  brightness: number; // 10–100
}

export type RoomLights = Record<RoomId, RoomLight>;

/** Sample day, hourly consumption in kWh (00:00 … 23:00). Illustrative only. */
export const SAMPLE_DAY_KWH = [
  0.32, 0.28, 0.26, 0.25, 0.26, 0.31, 0.58, 0.94, 1.08, 0.72, 0.55, 0.52,
  0.61, 0.57, 0.5, 0.54, 0.68, 0.96, 1.38, 1.62, 1.71, 1.44, 0.98, 0.56,
];
