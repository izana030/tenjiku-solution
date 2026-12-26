import { useI18n } from '../i18n/context';

export function PageFallback() {
  const { t } = useI18n();
  return (
    <div className="page-fallback" role="status" aria-live="polite">
      <span className="page-fallback__bar" />
      <span className="visually-hidden">{t.common.loading}</span>
    </div>
  );
}
