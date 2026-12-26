import type { Device } from '../data/devices';
import { useI18n } from '../i18n/context';
import { DeviceArt } from './DeviceArt';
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
      aria-controls="device-detail"
      onClick={(e) => onSelect(device.id, e.currentTarget)}
    >
      <span className="device-card__art">
        <DeviceArt kind={device.art} tone={device.tone} />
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
