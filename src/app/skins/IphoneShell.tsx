import { useAtomValue } from 'jotai';
import {
  Activity,
  ArrowLeftRight,
  Globe,
  ListFilter,
  Moon,
  ScrollText,
  Settings,
  Sun,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useSlidingIndicator } from '~/hooks/useSlidingIndicator';
import { switchTheme, themeAtom } from '~/store/app';

import type { SkinShellProps } from './types';

const navIcons = {
  activity: Activity,
  globe: Globe,
  command: ListFilter,
  link: ArrowLeftRight,
  file: ScrollText,
  settings: Settings,
};

const statusInfo = {
  checking: { label: 'backend_checking', dot: 'bg-warn' },
  connected: { label: 'backend_test_ok', dot: 'bg-success' },
  unreachable: { label: 'backend_test_unreachable', dot: 'bg-destructive' },
} as const;

function MobileThemeButton() {
  const { t } = useTranslation();
  const theme = useAtomValue(themeAtom);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const dark = theme === 'dark' || (theme === 'auto' && prefersDark);
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      className="ios-theme grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-primary focus-visible:outline-2 focus-visible:outline-ring"
      aria-label={`${t('switch_theme')} · ${t(dark ? 'color_mode_light' : 'color_mode_dark')}`}
      onClick={() => switchTheme(dark ? 'light' : 'dark')}
    >
      <Icon size={20} strokeWidth={1.9} aria-hidden />
    </button>
  );
}

function Navigation({ pages, currentPath }: Pick<SkinShellProps, 'pages' | 'currentPath'>) {
  const { containerRef, indicatorRef } = useSlidingIndicator('[aria-current="page"]');

  return (
    <nav className="ios-nav">
      <div ref={containerRef} className="ios-nav-items relative flex">
        <div
          ref={indicatorRef}
          aria-hidden
          className="ios-nav-indicator pointer-events-none absolute top-0 left-0 opacity-0"
        />
        {pages.map(({ to, iconId, label }) => {
          const Icon = navIcons[iconId];
          const active = currentPath === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className="ios-nav-link relative flex min-w-0 items-center no-underline select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.8} className="shrink-0" aria-hidden />
              <span className="max-w-full truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function IphoneShell({
  pages,
  currentPath,
  apiConfigs,
  selectedIndex,
  backendStatus,
  onSelectBackend,
  coreName,
  coreVersion,
  children,
}: SkinShellProps) {
  const { t } = useTranslation();
  const mobile = useMediaQuery('(max-width: 768px)');
  const status = t(statusInfo[backendStatus].label);
  const navigation = <Navigation pages={pages} currentPath={currentPath} />;
  const backend = (
    <div className="ios-backend min-w-0" data-status={backendStatus}>
      <BackendSwitcher
        apiConfigs={apiConfigs}
        selectedIndex={selectedIndex}
        status={backendStatus}
        onSelect={onSelectBackend}
      />
    </div>
  );

  return (
    <div className="ios-shell fixed inset-0 flex bg-background text-foreground">
      {mobile ? (
        <>
          <header className="ios-utility flex shrink-0 items-center justify-between gap-3">
            {backend}
            <span role="status" className="sr-only">
              {status}
            </span>
            <MobileThemeButton />
          </header>
          {navigation}
        </>
      ) : (
        <aside className="ios-sidebar flex w-[224px] shrink-0 flex-col overflow-y-auto">
          <header className="px-3 pt-2 pb-5">
            <div className="text-[30px] leading-tight font-bold tracking-tight text-foreground-strong">
              yacd
            </div>
            <div
              role="status"
              title={status}
              className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-medium"
            >
              <span
                aria-hidden
                className={`size-2 shrink-0 rounded-full ${statusInfo[backendStatus].dot}`}
              />
              <span className="truncate">
                {backendStatus === 'connected' && coreName ? (
                  <>
                    {coreName}
                    <span className="sr-only"> {status}</span>
                  </>
                ) : (
                  status
                )}
              </span>
            </div>
          </header>
          {navigation}
          <footer className="mt-auto flex flex-col gap-2 pt-6">
            {backend}
            <div className="flex items-center gap-2 px-1">
              <ThemeSwitcher />
              {coreVersion && (
                <span
                  className="truncate text-xs text-muted-foreground tabular-nums"
                  title={coreVersion}
                >
                  {coreVersion}
                </span>
              )}
            </div>
          </footer>
        </aside>
      )}
      <main
        key={currentPath}
        data-page={currentPath}
        className="ios-content min-h-0 min-w-0 flex-1 overflow-auto"
      >
        {children}
      </main>
    </div>
  );
}
