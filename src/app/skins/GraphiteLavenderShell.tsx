import { Server } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';

import type { SkinShellProps } from './types';

export function GraphiteLavenderShell({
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
  const navigation = useRef<HTMLElement>(null);
  const statusLabel = {
    connected: t('backend_online', { defaultValue: 'Online' }),
    checking: t('backend_checking'),
    unreachable: t('backend_offline', { defaultValue: 'Offline' }),
  }[backendStatus];

  // The sing-box API can include the core name in the version itself.
  const version =
    coreName && coreVersion && !coreVersion.toLowerCase().startsWith(coreName.toLowerCase())
      ? `${coreName} ${coreVersion}`
      : coreVersion;

  useLayoutEffect(() => {
    const nav = navigation.current;
    if (!nav) return;

    // Keep deep links visible when long translations overflow the phone strip.
    const revealCurrent = () => {
      if (nav.scrollWidth > nav.clientWidth) {
        nav.querySelector('[aria-current="page"]')?.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
        });
      }
    };
    const observer = new ResizeObserver(revealCurrent);
    observer.observe(nav);
    revealCurrent();
    return () => observer.disconnect();
  }, [currentPath, pages]);

  return (
    <div className="gl-shell">
      <aside className="gl-rail">
        <header className="gl-identity">
          <strong>yacd</strong>
          <div className="gl-status" role="status">
            {t('core', { defaultValue: 'core' })} ·
            <span data-status={backendStatus}>{statusLabel}</span>
          </div>
          {version && (
            <div className="gl-version" title={version}>
              {version}
            </div>
          )}
        </header>

        <nav className="gl-nav" ref={navigation}>
          {pages.map(({ to, label }) => (
            <NavLink key={to} to={to} end>
              <span aria-hidden="true">›</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <footer className="gl-tools">
          <div className="gl-backend">
            <BackendSwitcher
              apiConfigs={apiConfigs}
              selectedIndex={selectedIndex}
              status={backendStatus}
              onSelect={onSelectBackend}
            />
            <Server aria-hidden="true" size={16} />
          </div>
          <ThemeSwitcher />
        </footer>
      </aside>

      <main className="gl-content" key={currentPath}>
        {children}
      </main>
    </div>
  );
}
