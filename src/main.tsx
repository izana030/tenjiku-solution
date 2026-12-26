import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import '@fontsource-variable/unbounded/wght.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-ext-400.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/controls.css';
import { createAppRouter } from './router';
import { LANG_STORAGE_KEY } from './i18n/routes';

// A visitor who chose English lands on /en when opening the bare root.
// Runs before the router starts; shared Turkish deep links are left as they are.
try {
  if (window.location.pathname === '/' && localStorage.getItem(LANG_STORAGE_KEY) === 'en') {
    window.history.replaceState(null, '', '/en' + window.location.search + window.location.hash);
  }
} catch {
  /* storage blocked: stay on the Turkish default */
}

const router = createAppRouter();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
