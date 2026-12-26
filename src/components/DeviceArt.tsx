import type { ArtKind, DeviceTone } from '../data/devices';

/*
 * Authored line illustrations for each device type (viewBox 160×120).
 * Body strokes in plan slate; the "live" part lights in the device's accent when active.
 */

const ACCENT: Record<ArtKind, string> = {
  pendant: '#FCD9A0',
  strip: '#22D3EE',
  switch: '#B79CFF',
  thermostat: '#B79CFF',
  valve: '#FBBF24',
  meter: '#22D3EE',
  plug: '#22D3EE',
  solar: '#22D3EE',
  motion: '#22D3EE',
  contact: '#B79CFF',
  air: '#4ADE80',
  leak: '#22D3EE',
};

function Drawing({ kind, a }: { kind: ArtKind; a: string }) {
  switch (kind) {
    case 'pendant':
      return (
        <>
          <path d="M80 8v34" />
          <path d="M70 42h20" />
          <ellipse cx="80" cy="66" rx="40" ry="11" />
          <ellipse cx="80" cy="66" rx="30" ry="7" stroke={a} strokeWidth="2.4" />
          <path d="M48 84c10 18 54 18 64 0" stroke={a} strokeOpacity="0.45" strokeDasharray="2 5" />
        </>
      );
    case 'strip':
      return (
        <>
          <path d="M14 46h132v14H14z" />
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={20 + i * 11.6} y="50" width="5" height="6" rx="1" fill={a} stroke="none" />
          ))}
          <path d="M14 70c30 22 102 22 132 0" stroke={a} strokeOpacity="0.4" strokeDasharray="2 5" />
          <path d="M146 53h8" />
        </>
      );
    case 'switch':
      return (
        <>
          <rect x="46" y="16" width="68" height="88" rx="12" />
          <path d="M80 22v76M50 60h60" strokeOpacity="0.5" />
          <circle cx="63" cy="40" r="3" fill={a} stroke="none" />
          <circle cx="97" cy="40" r="3" />
          <circle cx="63" cy="80" r="3" />
          <circle cx="97" cy="80" r="3" />
        </>
      );
    case 'thermostat':
      return (
        <>
          <circle cx="80" cy="60" r="44" />
          <circle cx="80" cy="60" r="34" strokeOpacity="0.5" />
          <path d="M54 82a34 34 0 1 1 52 0" stroke={a} strokeWidth="3" />
          <text x="80" y="66" textAnchor="middle" fontSize="18" fill="#F1F5F9" stroke="none" fontFamily="var(--font-display)">22°</text>
        </>
      );
    case 'valve':
      return (
        <>
          <rect x="58" y="18" width="44" height="58" rx="10" />
          <path d="M66 32h28" stroke={a} strokeWidth="2.4" />
          <path d="M72 76v14h16V76" />
          <path d="M40 98h80M60 90h40v8H60z" />
          <rect x="70" y="44" width="20" height="10" rx="2" stroke={a} />
        </>
      );
    case 'meter':
      return (
        <>
          <rect x="44" y="12" width="72" height="96" rx="6" />
          <rect x="54" y="24" width="52" height="26" rx="3" />
          <path d="M58 42l8-8 8 6 8-10 8 6 8-4" stroke={a} strokeWidth="2" />
          <path d="M54 62h52M54 72h52" strokeOpacity="0.5" />
          <circle cx="62" cy="92" r="4" fill={a} stroke="none" />
          <path d="M72 92h34" strokeOpacity="0.5" />
        </>
      );
    case 'plug':
      return (
        <>
          <rect x="48" y="18" width="64" height="76" rx="16" />
          <circle cx="68" cy="56" r="4" />
          <circle cx="92" cy="56" r="4" />
          <path d="M66 82h28" stroke={a} strokeWidth="2.4" />
          <path d="M80 94v14" />
        </>
      );
    case 'solar':
      return (
        <>
          <path d="M22 84l22-48h94l-22 48z" />
          <path d="M51 36l-14 48M80 36l-10 48M109 36l-8 48M33 60h96" strokeOpacity="0.6" />
          <path d="M68 84v18M92 84v18M58 102h44" />
          <circle cx="132" cy="18" r="7" stroke={a} />
        </>
      );
    case 'motion':
      return (
        <>
          <circle cx="80" cy="64" r="26" />
          <circle cx="80" cy="64" r="10" fill={a} fillOpacity="0.2" stroke={a} />
          <path d="M44 34a50 50 0 0 1 72 0" stroke={a} strokeOpacity="0.5" />
          <path d="M34 22a66 66 0 0 1 92 0" stroke={a} strokeOpacity="0.3" />
        </>
      );
    case 'contact':
      return (
        <>
          <rect x="38" y="34" width="44" height="52" rx="6" />
          <rect x="92" y="34" width="22" height="52" rx="6" />
          <path d="M84 60h6" stroke={a} strokeWidth="2.4" />
          <path d="M20 102h120" strokeOpacity="0.5" />
          <circle cx="60" cy="48" r="3" fill={a} stroke="none" />
        </>
      );
    case 'air':
      return (
        <>
          <rect x="44" y="20" width="72" height="80" rx="18" />
          <path d="M60 52c8-8 16 8 24 0s16 8 24 0" stroke={a} strokeWidth="2" />
          <path d="M60 66c8-8 16 8 24 0s16 8 24 0" stroke={a} strokeOpacity="0.5" strokeWidth="2" />
          <circle cx="80" cy="86" r="3" fill={a} stroke="none" />
        </>
      );
    case 'leak':
      return (
        <>
          <ellipse cx="80" cy="80" rx="34" ry="12" />
          <path d="M46 80V64c0-7 15-12 34-12s34 5 34 12v16" />
          <path d="M80 12c-8 12-14 20-14 27a14 14 0 0 0 28 0c0-7-6-15-14-27z" stroke={a} />
          <path d="M60 104h40" stroke={a} strokeOpacity="0.4" strokeDasharray="2 5" />
        </>
      );
  }
}

export function DeviceArt({ kind, tone, size = 'md' }: { kind: ArtKind; tone: DeviceTone; size?: 'md' | 'lg' }) {
  const accent = tone === 'idle' ? '#56657F' : tone === 'alert' ? '#FBBF24' : ACCENT[kind];
  return (
    <svg
      viewBox="0 0 160 120"
      className={`device-art device-art--${size}`}
      fill="none"
      stroke="#8794AB"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <Drawing kind={kind} a={accent} />
    </svg>
  );
}
