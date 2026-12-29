import { useAtomValue } from 'jotai';
import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import AppLogo from '~/components/shared/AppLogo';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useSlidingIndicator } from '~/hooks/useSlidingIndicator';
import { switchTheme, themeAtom } from '~/store/app';

import { IphoneTabIcon } from './IphoneTabIcon';
import type { SkinShellProps } from './types';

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
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
      aria-label={`${t('switch_theme')} · ${t(dark ? 'color_mode_light' : 'color_mode_dark')}`}
      onClick={() => switchTheme(dark ? 'light' : 'dark')}
    >
      <Icon size={20} strokeWidth={1.9} aria-hidden />
    </button>
  );
}

function Navigation({
  pages,
  currentPath,
  mobile,
}: Pick<SkinShellProps, 'pages' | 'currentPath'> & { mobile: boolean }) {
  const { t } = useTranslation();
  const veryNarrow = useMediaQuery('(max-width: 364px)');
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
          const active = currentPath === to;
          let caption = label;
          if (to === '/connections')
            caption = mobile ? t('Conns', { context: 'compact' }) : t('Connections');
          if (veryNarrow && to === '/configs') caption = t('Config', { context: 'compact' });
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className="ios-nav-link relative flex min-w-0 items-center no-underline select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              aria-label={to === '/connections' ? t('Connections') : label}
            >
              <IphoneTabIcon id={iconId} selected={active} />
              <span className="max-w-full truncate">{caption}</span>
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
  const version =
    coreVersion && coreName && !coreVersion.startsWith(coreName)
      ? `${coreName} ${coreVersion}`
      : coreVersion;
  const navigation = <Navigation pages={pages} currentPath={currentPath} mobile={mobile} />;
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
          <header className="ios-utility absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 pt-[max(10px,env(safe-area-inset-top))] pb-2">
            {backend}
            <span role="status" className="sr-only">
              {status}
            </span>
            <MobileThemeButton />
          </header>
          {navigation}
        </>
      ) : (
        <aside className="ios-sidebar m-3 flex w-[228px] shrink-0 flex-col overflow-y-auto rounded-[26px] p-3">
          <header className="px-3 pt-2 pb-6">
            <div className="flex items-center gap-2.5 text-[30px] leading-tight font-bold tracking-tight">
              <AppLogo size={32} />
              {t('app_name')}
            </div>
            <div
              role="status"
              title={version ?? status}
              className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-medium"
            >
              <span
                aria-hidden
                className={`size-2 shrink-0 rounded-full ${statusInfo[backendStatus].dot}`}
              />
              <span className="truncate">
                {version ?? status}
                {version && <span className="sr-only"> {status}</span>}
              </span>
            </div>
          </header>
          {navigation}
          <footer className="mt-auto flex items-center justify-between gap-2 pt-6">
            {backend}
            <ThemeSwitcher />
          </footer>
        </aside>
      )}
      <main
        key={currentPath}
        data-page={currentPath}
        className="ios-content min-h-0 min-w-0 flex-1 overflow-auto"
      >
        {currentPath === '/configs' && <h1 className="ios-config-title">{t('Config')}</h1>}
        {children}
      </main>
    </div>
  );
}
