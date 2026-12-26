import type { DeviceTone } from '../data/devices';
import './StatusPill.css';

/** Status with dot + tone word + detail, never colour alone. */
export function StatusPill({ tone, label, text }: { tone: DeviceTone; label: string; text?: string }) {
  return (
    <span className={`status-pill status-pill--${tone}`}>
      <span className="status-pill__dot" aria-hidden="true" />
      <span className="status-pill__label">{label}</span>
      {text && <span className="status-pill__text">· {text}</span>}
    </span>
  );
}
