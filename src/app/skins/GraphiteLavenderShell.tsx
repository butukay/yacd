import {
  Activity,
  FileText,
  Globe,
  ListFilter,
  Network,
  Server,
  Settings2,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import AppLogo from '~/components/shared/AppLogo';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';

import type { NavIconId, SkinShellProps } from './types';

const icons: Record<NavIconId, LucideIcon> = {
  activity: Activity,
  globe: Globe,
  command: ListFilter,
  link: Network,
  file: FileText,
  settings: Settings2,
};

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = event.target as HTMLElement;
  const list = target.closest('.gl-nav, .yacd-header-tabs, [role="radiogroup"]');
  if (!list) return;
  const items = Array.from(list.querySelectorAll<HTMLElement>('a, button:enabled'));
  const index = items.indexOf(target);
  if (index < 0) return;
  const next = {
    ArrowDown: (index + 1) % items.length,
    ArrowRight: (index + 1) % items.length,
    ArrowUp: (index + items.length - 1) % items.length,
    ArrowLeft: (index + items.length - 1) % items.length,
    Home: 0,
    End: items.length - 1,
  }[event.key];
  if (typeof next !== 'number') return;
  event.preventDefault();
  items[next].focus();
  if (items[next].matches('[role="radio"], [role="tab"]')) items[next].click();
}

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
  const statusLabel = {
    connected: t('backend_online', { defaultValue: 'Online' }),
    checking: t('backend_checking'),
    unreachable: t('backend_offline', { defaultValue: 'Offline' }),
  }[backendStatus];
  // sing-box may already include the core name in its version.
  const version =
    coreName && coreVersion && !coreVersion.toLowerCase().startsWith(coreName.toLowerCase())
      ? `${coreName} ${coreVersion}`
      : coreVersion;
  const sections = [
    ['general', t('general')],
    ...(coreName === 'mihomo' ? [['tun', 'TUN']] : []),
    ['management', t('management')],
    ['dashboard', t('dashboard')],
  ];

  useEffect(() => {
    const focusSearch = (event: globalThis.KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing
      )
        return;
      if (
        document.querySelector('[role="dialog"]') ||
        (event.target as HTMLElement)?.closest?.('input, textarea, select, [contenteditable]')
      )
        return;
      const search = document.querySelector<HTMLInputElement>(
        '.gl-content .yacd-header-search input',
      );
      if (!search) return;
      event.preventDefault();
      search.focus();
      search.select();
    };
    document.addEventListener('keydown', focusSearch);
    return () => document.removeEventListener('keydown', focusSearch);
  }, []);

  return (
    <div className="gl-shell" onKeyDown={moveFocus}>
      <aside className="gl-rail">
        <header className="gl-identity">
          <strong className="flex items-center gap-2">
            <AppLogo size={22} />
            {t('app_name')}
          </strong>
          <ThemeSwitcher />
        </header>
        <nav className="gl-nav">
          {pages.map(({ to, iconId, label }) => {
            const Icon = icons[iconId];
            const title = iconId === 'link' ? t('Connections') : label;
            return (
              <NavLink key={to} to={to} end title={title} aria-label={title}>
                <Icon size={16} strokeWidth={1.6} aria-hidden />
                <span>{title}</span>
              </NavLink>
            );
          })}
        </nav>
        {currentPath === '/configs' && (
          <nav className="gl-section-links" aria-label={t('Config')}>
            {sections.map(([key, title]) => (
              <button
                type="button"
                key={key}
                onClick={() => {
                  const section = document.getElementById(`gl-config-${key}`);
                  section?.scrollIntoView({ block: 'start' });
                  section?.focus({ preventScroll: true });
                }}
              >
                {title}
              </button>
            ))}
          </nav>
        )}
        <footer className="gl-tools">
          <div className="gl-backend">
            <Server aria-hidden size={16} strokeWidth={1.6} />
            <BackendSwitcher
              apiConfigs={apiConfigs}
              selectedIndex={selectedIndex}
              status={backendStatus}
              onSelect={onSelectBackend}
            />
          </div>
          <div className="gl-status" role="status">
            {version && (
              <span className="gl-version" title={version}>
                {version}
              </span>
            )}
            <span data-status={backendStatus}>{statusLabel}</span>
          </div>
        </footer>
      </aside>

      <main className="gl-content" key={currentPath} data-page={currentPath}>
        {children}
      </main>
    </div>
  );
}
