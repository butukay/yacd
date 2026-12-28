import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';

import type { SkinShellProps } from './types';

export function OpenWrtShell({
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
  const activeLink = useRef<HTMLAnchorElement>(null);

  // Keep the selected tab visible on narrow screens, including on history navigation.
  useLayoutEffect(() => {
    activeLink.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [currentPath, pages]);

  const statusLabel = {
    checking: t('backend_checking'),
    connected: t('backend_test_ok'),
    unreachable: t('backend_offline', { defaultValue: 'Offline' }),
  }[backendStatus];

  // Some controllers already include the core name in their version string.
  const version =
    coreName && coreVersion && !coreVersion.toLowerCase().startsWith(coreName.toLowerCase())
      ? `${coreName} ${coreVersion}`
      : coreVersion;

  return (
    <div className="luci-shell fixed inset-0 flex flex-col bg-background text-foreground">
      <header className="luci-navbar shrink-0">
        <div className="luci-bar mx-auto flex max-w-[1360px] items-center">
          <Link className="luci-brand" to="/home">
            OpenWrt <span>LuCI</span>
          </Link>
          <nav className="luci-nav flex min-w-0 overflow-x-auto">
            {pages.map(({ to, label }) => {
              const active = currentPath === to;
              return (
                <Link
                  key={to}
                  to={to}
                  ref={active ? activeLink : undefined}
                  aria-current={active ? 'page' : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="luci-tools ml-auto flex items-center">
            <span className="luci-status" role="status" data-status={backendStatus} title={version}>
              {statusLabel}
            </span>
            <div className="luci-backend">
              <BackendSwitcher
                apiConfigs={apiConfigs}
                selectedIndex={selectedIndex}
                status={backendStatus}
                onSelect={onSelectBackend}
              />
            </div>
            <ThemeSwitcher />
            {version && (
              <span className="luci-version truncate font-mono" title={version}>
                {version}
              </span>
            )}
          </div>
        </div>
      </header>
      <main
        key={currentPath}
        data-page={currentPath}
        className="luci-content min-h-0 grow overflow-auto [&>*]:mx-auto [&>*]:max-w-[1360px]"
      >
        {children}
      </main>
    </div>
  );
}
