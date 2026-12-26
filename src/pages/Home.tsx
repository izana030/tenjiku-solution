import { useSeo } from '../hooks/useSeo';
import { useI18n } from '../i18n/context';

export default function Home() {
  useSeo('home');
  const { t } = useI18n();
  return (
    <div className="container page-head">
      <h1>{t.home.heroTitle}</h1>
    </div>
  );
}
