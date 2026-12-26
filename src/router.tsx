import { lazy } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { Layout } from './layout/Layout';
import { ROUTES, ROUTE_ORDER, type RouteKey } from './i18n/routes';

const pages: Record<RouteKey, ReturnType<typeof lazy>> = {
  home: lazy(() => import('./pages/Home')),
  devices: lazy(() => import('./pages/Devices')),
  dashboard: lazy(() => import('./pages/Dashboard')),
  contact: lazy(() => import('./pages/Contact')),
};
const NotFound = lazy(() => import('./pages/NotFound'));

const children: RouteObject[] = ROUTE_ORDER.flatMap((key) => {
  const Page = pages[key];
  return [
    { path: ROUTES[key].tr, element: <Page /> },
    { path: ROUTES[key].en, element: <Page /> },
  ];
});
children.push({ path: '*', element: <NotFound /> });

/** Created after the language redirect in main.tsx so the router starts on the final URL. */
export function createAppRouter() {
  return createBrowserRouter([{ element: <Layout />, children }]);
}
