import { Activity, ArrowLeftRight, Globe, ListTree, ScrollText, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';
import { useSlidingIndicator } from '~/hooks/useSlidingIndicator';

import type { SkinShellProps } from './types';

const navIcons = {
  activity: Activity,
  globe: Globe,
  command: ListTree,
  link: ArrowLeftRight,
  file: ScrollText,
  settings: Settings,
};

const statusLabel = {
  checking: 'backend_checking',
  connected: 'backend_test_ok',
  unreachable: 'backend_test_unreachable',
};

function MacIdentity({ status }: { status: SkinShellProps['backendStatus'] }) {
  const { t } = useTranslation();
  const label = t(statusLabel[status]);

  return (
    <div className="mac-identity flex items-center gap-2.5 px-2.5 text-[17px] font-bold tracking-tight text-foreground-strong">
      <svg width="30" height="32" viewBox="0 0 30 32" aria-hidden="true">
        <path fill="#64818f" d="M1 10Q1 8 3 7L13 1Q15 0 17 1L27 7Q29 8 29 10L15 20Z" />
        <path fill="#405660" d="M1 9L15 18V32L3 24Q1 23 1 21Z" />
        <path fill="#506b78" d="M29 9L15 18V32L27 24Q29 23 29 21Z" />
        <path fill="#e1e8ed" d="M6 5.2L10 2.8L24 12.2L20 14.8Z" />
        <path fill="#b9c9d4" d="M20 14.8L24 12.2V17L20 19.6Z" />
      </svg>
      {t('yacd', 'yacd')}
      <span
        role="img"
        aria-label={label}
        title={label}
        data-status={status}
        className="mac-status size-[7px] rounded-full"
      />
    </div>
  );
}

export function MacShell({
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
  const { containerRef, indicatorRef } = useSlidingIndicator('[aria-current="page"]');
  const version =
    coreName && coreVersion && !coreVersion.toLowerCase().startsWith(coreName.toLowerCase())
      ? `${coreName} ${coreVersion}`
      : coreVersion;

  return (
    <div className="mac-shell fixed inset-0 flex bg-background text-foreground">
      <aside className="mac-sidebar flex shrink-0 flex-col overflow-y-auto">
        <MacIdentity status={backendStatus} />
        <h2 className="mac-section mb-1 px-2.5 text-[11px] font-semibold tracking-[0.055em] text-muted-foreground uppercase">
          {t('dashboard')}
        </h2>
        <nav
          ref={containerRef}
          aria-label={t('dashboard')}
          className="mac-nav relative flex shrink-0 gap-0.5"
        >
          <div
            ref={indicatorRef}
            aria-hidden="true"
            className="mac-selection pointer-events-none absolute top-0 left-0 opacity-0 data-[animate=true]:transition-[transform,width,height] data-[animate=true]:duration-200 data-[animate=true]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:data-[animate=true]:transition-none"
          />
          {pages.map(({ to, iconId, label }) => {
            const Icon = navIcons[iconId];
            return (
              <Link
                key={to}
                to={to}
                aria-current={currentPath === to ? 'page' : undefined}
                aria-label={label}
                title={label}
                className="relative flex min-w-0 items-center gap-2.5 text-[13px] font-medium no-underline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-1"
              >
                <Icon size={16} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </nav>

        <footer className="mac-footer mt-auto flex flex-col gap-2">
          <BackendSwitcher
            apiConfigs={apiConfigs}
            selectedIndex={selectedIndex}
            status={backendStatus}
            onSelect={onSelectBackend}
          />
          <div className="mac-utilities flex items-center justify-between gap-2">
            <ThemeSwitcher />
            {coreVersion && (
              <span
                className="truncate rounded-[5px] bg-badge px-1.5 py-0.5 text-[11px] text-badge-foreground tabular-nums"
                title={version}
              >
                {version}
              </span>
            )}
          </div>
        </footer>
      </aside>

      <main
        key={currentPath}
        className="min-h-0 min-w-0 flex-1 overflow-auto [scrollbar-gutter:stable]"
      >
        {children}
      </main>
    </div>
  );
}
