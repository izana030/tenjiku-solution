import type { Device } from '../data/devices';
import { useI18n } from '../i18n/context';
import { StatusPill } from './StatusPill';
import './DeviceCard.css';

interface DeviceCardProps {
  device: Device;
  selected: boolean;
  onSelect: (id: string, trigger: HTMLButtonElement) => void;
}

/** Device tile. The whole card is one button that opens the detail view. */
export function DeviceCard({ device, selected, onSelect }: DeviceCardProps) {
  const { lang, t } = useI18n();
  return (
    <button
      type="button"
      className={`device-card${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      onClick={(e) => onSelect(device.id, e.currentTarget)}
    >
      <span className="device-card__art">
        <img src={`/images/devices/${device.id}.webp`} alt="" width={800} height={600} loading="lazy" decoding="async" />
      </span>
      <span className="device-card__body">
        <span className="device-card__cat">{t.devices.categories[device.category]}</span>
        <span className="device-card__name">{device.name[lang]}</span>
        <span className="device-card__summary">{device.summary[lang]}</span>
        <StatusPill tone={device.tone} label={t.devices.statusTone[device.tone]} text={device.status[lang]} />
      </span>
    </button>
  );
}
