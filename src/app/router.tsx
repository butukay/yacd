import { useAtomValue } from 'jotai';
import { Suspense } from 'react';
import {
  HashRouter,
  Navigate,
  Route,
  RouteObject,
  Routes,
  useLocation,
  useRoutes,
} from 'react-router-dom';

import SideBar from '~/app/SideBar';
import { Head } from '~/components/shared/Head';
import Loading from '~/components/shared/Loading';
import { cn } from '~/lib/utils';
import { resolvedSkinAtom } from '~/store/app';

import BackendPage from '../pages/BackendPage';
import ConfigPage from '../pages/ConfigPage';
import ConnectionsPage from '../pages/ConnectionsPage';
import HomePage from '../pages/HomePage';
import LogsPage from '../pages/LogsPage';
import ProxiesPage from '../pages/ProxiesPage';
import RulesPage from '../pages/RulesPage';
import StyleGuidePage from '../pages/StyleGuidePage';

import APIDiscoveryContainer from './APIDiscoveryContainer';

const routes = [
  { path: '/', element: <Navigate to="/proxies" replace /> },
  { path: '/home', element: <HomePage /> },
  { path: '/connections', element: <ConnectionsPage /> },
  { path: '/configs', element: <ConfigPage /> },
  { path: '/logs', element: <LogsPage /> },
  { path: '/proxies', element: <ProxiesPage /> },
  { path: '/rules', element: <RulesPage /> },
  import.meta.env.DEV ? { path: '/style', element: <StyleGuidePage /> } : false,
].filter(Boolean) as RouteObject[];

function DashboardRouter() {
  const page = useRoutes(routes);
  const { pathname } = useLocation();
  const resolvedSkin = useAtomValue(resolvedSkinAtom);
  const isIphone = resolvedSkin === 'iphone';
  return (
    <>
      <APIDiscoveryContainer />
      <SideBar />
      <div
        key={pathname}
        className={cn(
          'min-w-0 grow overflow-auto opacity-100 transition-opacity duration-200 ease-out [scrollbar-gutter:stable] starting:opacity-0 motion-reduce:transition-none',
          isIphone
            ? 'max-[768px]:pt-[env(safe-area-inset-top)] max-[768px]:pb-[calc(86px+env(safe-area-inset-bottom))]'
            : 'max-[768px]:pt-[calc(64px+env(safe-area-inset-top))] max-[768px]:pb-0',
        )}
      >
        <Suspense fallback={<Loading />}>{page}</Suspense>
      </div>
    </>
  );
}

export function AppRouter() {
  return (
    <div className="fixed inset-0 flex bg-background text-foreground max-[768px]:flex-col">
      <Head />
      <Suspense fallback={<Loading />}>
        <HashRouter>
          <Routes>
            <Route path="/backend" element={<BackendPage />} />
            <Route path="*" element={<DashboardRouter />} />
          </Routes>
        </HashRouter>
      </Suspense>
    </div>
  );
}
