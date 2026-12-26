import { Suspense, useEffect, useRef, useState } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { SkipLink } from './SkipLink';
import { PageFallback } from './PageFallback';
import './Layout.css';

/** Keeps the outgoing page rendered while it animates out. */
function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

export function Layout() {
  const location = useLocation();
  const reduce = useReducedMotion();
  const firstRender = useRef(true);

  const onExitComplete = () => {
    window.scrollTo(0, 0);
    if (firstRender.current) return;
    // Move focus to the new page for keyboard and screen reader users.
    requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    firstRender.current = false;
  }, []);

  return (
    <LanguageProvider>
      <SkipLink />
      <Header />
      <AnimatePresence mode="wait" initial={false} onExitComplete={onExitComplete}>
        <motion.main
          id="main"
          key={location.pathname}
          tabIndex={-1}
          className="site-main"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduce ? 0.01 : 0.32, ease: [0.16, 1, 0.3, 1] }}
        >
          <Suspense fallback={<PageFallback />}>
            <FrozenOutlet />
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </LanguageProvider>
  );
}
