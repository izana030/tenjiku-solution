import { forwardRef } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type { Device } from '../../data/devices';
import { useI18n } from '../../i18n/context';
import { DeviceArt } from '../../components/DeviceArt';
import { StatusPill } from '../../components/StatusPill';
import { Button } from '../../components/Button';

interface DeviceDetailProps {
  device: Device;
  onClose?: () => void;
  headingId: string;
}

/** Detail view of one device; used in the desktop aside and the mobile sheet. */
export const DeviceDetail = forwardRef<HTMLHeadingElement, DeviceDetailProps>(function DeviceDetail(
  { device, onClose, headingId },
  headingRef,
) {
  const { lang, t, href } = useI18n();
  const d = t.devices.detail;
  return (
    <div className="device-detail">
      <div className="device-detail__art">
        <DeviceArt kind={device.art} tone={device.tone} size="lg" />
        {onClose && (
          <button type="button" className="device-detail__close" aria-label={d.close} onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="device-detail__body">
        <p className="device-detail__cat">{t.devices.categories[device.category]}</p>
        <h2 id={headingId} ref={headingRef} tabIndex={-1} className="device-detail__name">
          {device.name[lang]}
        </h2>
        <p className="device-detail__summary">{device.summary[lang]}</p>

        <dl className="device-detail__meta">
          <div>
            <dt>{d.status}</dt>
            <dd>
              <StatusPill tone={device.tone} label={t.devices.statusTone[device.tone]} text={device.status[lang]} />
            </dd>
          </div>
        </dl>

        <h3 className="device-detail__h">{d.features}</h3>
        <ul className="device-detail__features">
          {device.features[lang].map((f) => (
            <li key={f}>
              <Check size={16} aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>

        <h3 className="device-detail__h">{d.specs}</h3>
        <dl className="device-detail__specs">
          {device.specs.map((s) => (
            <div key={s.label.en}>
              <dt>{s.label[lang]}</dt>
              <dd className="tabular">{s.value[lang]}</dd>
            </div>
          ))}
        </dl>

        <Button to={href('dashboard')} variant="secondary" icon={<ArrowRight />}>
          {d.tryIt}
        </Button>
      </div>
    </div>
  );
});
