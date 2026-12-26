import { useId } from 'react';
import { PLAN_H, PLAN_W, ROOMS, type RoomId, type RoomLights } from '../data/home';
import './FloorPlan.css';

interface FloorPlanProps {
  lights: RoomLights;
  roomNames: Record<RoomId, string>;
  /** Renders HTML toggle buttons over each room. */
  interactive?: boolean;
  onToggle?: (id: RoomId) => void;
  toggleLabel?: (room: string, on: boolean) => string;
  /** A room drawn dashed and empty (404 page). */
  missing?: RoomId;
  showLabels?: boolean;
  title?: string;
  className?: string;
}

/** Furniture hints in plan notation, one per room. */
function Furniture({ id }: { id: RoomId }) {
  switch (id) {
    case 'living':
      return (
        <g>
          <rect x="34" y="96" width="96" height="30" rx="5" />
          <rect x="34" y="96" width="96" height="9" rx="3" />
          <rect x="60" y="56" width="44" height="26" rx="3" />
          <circle cx="160" cy="44" r="12" />
        </g>
      );
    case 'kitchen':
      return (
        <g>
          <path d="M210 20h90v18h-90z" />
          <circle cx="228" cy="29" r="5" />
          <circle cx="246" cy="29" r="5" />
          <rect x="234" y="62" width="44" height="26" rx="3" />
        </g>
      );
    case 'bath':
      return (
        <g>
          <rect x="320" y="20" width="60" height="30" rx="12" />
          <circle cx="366" cy="90" r="8" />
        </g>
      );
    case 'office':
      return (
        <g>
          <rect x="26" y="166" width="88" height="30" rx="3" />
          <circle cx="70" cy="214" r="10" />
          <path d="M150 166v70" />
          <path d="M160 166v70" />
        </g>
      );
    case 'hall':
      return (
        <g>
          <rect x="212" y="122" width="16" height="50" rx="2" />
          <path d="M240 250a30 30 0 0 1 30-30" strokeDasharray="3 3" />
        </g>
      );
    case 'bedroom':
      return (
        <g>
          <rect x="300" y="150" width="70" height="80" rx="4" />
          <rect x="306" y="156" width="26" height="16" rx="3" />
          <rect x="338" y="156" width="26" height="16" rx="3" />
        </g>
      );
  }
}

export function FloorPlan({
  lights,
  roomNames,
  interactive = false,
  onToggle,
  toggleLabel,
  missing,
  showLabels = true,
  title,
  className,
}: FloorPlanProps) {
  const uid = useId().replace(/:/g, '');
  const glowId = `glow-${uid}`;

  return (
    <div className={['floorplan', interactive && 'floorplan--interactive', className].filter(Boolean).join(' ')}>
      <svg
        viewBox={`0 0 ${PLAN_W} ${PLAN_H}`}
        className="floorplan__svg"
        role={title ? 'img' : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        <defs>
          <radialGradient id={glowId}>
            <stop offset="0%" stopColor="#FCD9A0" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#FCD9A0" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FCD9A0" stopOpacity="0" />
          </radialGradient>
          <pattern id={`grid-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0v10" fill="none" stroke="#141C2C" strokeWidth="0.6" />
          </pattern>
        </defs>

        <rect x="0" y="0" width={PLAN_W} height={PLAN_H} fill={`url(#grid-${uid})`} />

        {ROOMS.map((r) => {
          const light = lights[r.id];
          const lit = light.on && r.id !== missing;
          const cx = r.x + r.w / 2;
          const cy = r.y + r.h / 2;
          return (
            <g key={r.id} className={`floorplan__room${lit ? ' is-lit' : ''}${r.id === missing ? ' is-missing' : ''}`}>
              <rect className="floorplan__floor" x={r.x} y={r.y} width={r.w} height={r.h} />
              <ellipse
                className="floorplan__glow"
                cx={cx}
                cy={cy}
                rx={r.w * 0.62}
                ry={r.h * 0.62}
                fill={`url(#${glowId})`}
                style={{ opacity: lit ? 0.25 + (light.brightness / 100) * 0.75 : 0 }}
              />
              {r.id !== missing && (
                <g className="floorplan__furniture">
                  <Furniture id={r.id} />
                </g>
              )}
              <rect className="floorplan__wall" x={r.x} y={r.y} width={r.w} height={r.h} />
              {r.id !== missing && <circle className="floorplan__lamp" cx={cx} cy={cy - 4} r="4.5" />}
              {showLabels && r.id !== missing && (
                <text className="floorplan__label" x={r.x + 8} y={r.y + r.h - 9}>
                  {roomNames[r.id]}
                </text>
              )}
            </g>
          );
        })}

        {/* outer wall and door openings */}
        <rect className="floorplan__outer" x="10" y="10" width="380" height="240" />
        <path className="floorplan__door" d="M232 250h30" />
        <path className="floorplan__door" d="M200 60v30M200 180v30M240 110h28M280 170v30M330 110h24" />
      </svg>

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
                style={{
                  left: `${(r.x / PLAN_W) * 100}%`,
                  top: `${(r.y / PLAN_H) * 100}%`,
                  width: `${(r.w / PLAN_W) * 100}%`,
                  height: `${(r.h / PLAN_H) * 100}%`,
                }}
                onClick={() => onToggle(r.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
