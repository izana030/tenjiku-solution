import { useSeo } from '../hooks/useSeo';
import { useI18n } from '../i18n/context';

export default function NotFound() {
  useSeo('notFound');
  const { t } = useI18n();
  return (
    <div className="container page-head">
      <h1>{t.notFound.title}</h1>
    </div>
  );
}
