import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  FileText,
  Layers,
  PanelLeft,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import AppLogo from '~/components/shared/AppLogo';
import { MacToolbarTarget } from '~/components/shared/MacToolbarTarget';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';
import { useMediaQuery } from '~/hooks/useMediaQuery';

import type { NavPageItem, SkinShellProps } from './types';

function ActivityLine() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M2 15 7 9l4.3 4.3L18 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ConnectionsSymbol() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden>
      <circle cx="10" cy="4" r="2.6" />
      <circle cx="3.6" cy="15.7" r="2.6" />
      <circle cx="16.4" cy="15.7" r="2.6" />
      <path d="M10 6.6V10M3.6 13.1V12a2 2 0 0 1 2-2h8.8a2 2 0 0 1 2 2v1.1" />
    </svg>
  );
}

const navIcons = {
  activity: ActivityLine,
  globe: Layers,
  command: SlidersHorizontal,
  link: ConnectionsSymbol,
  file: FileText,
  settings: Settings,
};

const sections = [
  { title: 'mac_monitor', paths: ['/home', '/connections', '/logs'] },
  { title: 'c_network', paths: ['/proxies', '/rules', '/configs'] },
];

// Only navigate to entries visited inside this dashboard. A fresh deep link
// must never send the user back to an unrelated browser tab or origin.
function HistoryButtons() {
  const { t } = useTranslation();
  const { key } = useLocation();
  const action = useNavigationType();
  const navigate = useNavigate();
  const [history, setHistory] = useState({ keys: [key], position: 0 });

  useLayoutEffect(() => {
    setHistory((previous) => {
      const { keys, position } = previous;
      if (keys[position] === key) return previous;
      if (action === 'PUSH')
        return { keys: [...keys.slice(0, position + 1), key], position: position + 1 };
      if (action === 'REPLACE') return { keys: keys.with(position, key), position };
      const index = keys.indexOf(key);
      return index < 0 ? { keys: [key], position: 0 } : { keys, position: index };
    });
  }, [key, action]);

  return (
    <div className="mac-history">
      <button
        type="button"
        aria-label={t('mac_back')}
        title={t('mac_back')}
        disabled={history.position === 0}
        onClick={() => navigate(-1)}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label={t('mac_forward')}
        title={t('mac_forward')}
        disabled={history.position === history.keys.length - 1}
        onClick={() => navigate(1)}
      >
        <ChevronRight />
      </button>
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
  const narrow = useMediaQuery('(max-width: 860px)');
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toolbar, setToolbar] = useState<HTMLDivElement | null>(null);
  const sidebar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const overlay = narrow && drawer;
  const visible = narrow ? drawer : !collapsed;
  const label = (page: NavPageItem) => (page.to === '/connections' ? t('Connections') : page.label);
  const current = pages.find((page) => page.to === currentPath);
  const version =
    coreName && coreVersion && !coreVersion.toLowerCase().startsWith(coreName.toLowerCase())
      ? `${coreName} ${coreVersion}`
      : coreVersion;
  const menuLabel = t(visible ? 'mac_hide_sidebar' : 'mac_show_sidebar');

  useEffect(() => setDrawer(false), [currentPath, narrow]);
  useLayoutEffect(() => {
    if (overlay) sidebar.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
  }, [overlay]);
  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || document.querySelector('[role="dialog"]')) return;
      if (event.key === 'Escape' && overlay) {
        setDrawer(false);
        requestAnimationFrame(() => toggle.current?.focus());
      }
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key === '\\') {
        event.preventDefault();
        if (narrow) setDrawer((value) => !value);
        else setCollapsed((value) => !value);
      }
      if (event.key.toLowerCase() === 'f' && !overlay) {
        const search = toolbar?.querySelector<HTMLInputElement>('.yacd-header-search input');
        if (search) {
          event.preventDefault();
          search.focus();
          search.select();
        }
      }
    };
    window.addEventListener('keydown', keyDown);
    return () => window.removeEventListener('keydown', keyDown);
  }, [narrow, overlay, toolbar]);

  return (
    <div className="mac-shell">
      {overlay && <div className="mac-backdrop" onClick={() => setDrawer(false)} aria-hidden />}
      <aside
        ref={sidebar}
        className="mac-sidebar"
        id="mac-sidebar"
        hidden={!visible}
        aria-label={t('dashboard')}
      >
        <div className="mac-identity">
          <AppLogo size={27} />
          {t('app_name')}
          <button
            type="button"
            aria-label={menuLabel}
            title={menuLabel}
            aria-controls="mac-sidebar"
            aria-expanded={visible}
            onClick={() => {
              if (narrow) setDrawer(false);
              else setCollapsed(true);
              requestAnimationFrame(() => toggle.current?.focus());
            }}
          >
            <ChevronsLeft />
          </button>
        </div>
        <nav className="mac-nav" aria-label={t('dashboard')}>
          {sections.map(({ title, paths }) => (
            <section key={title}>
              <h2>{t(title)}</h2>
              {paths.map((path) => {
                const page = pages.find((item) => item.to === path);
                if (!page) return null;
                const Icon = navIcons[page.iconId];
                return (
                  <Link
                    key={path}
                    to={path}
                    aria-current={currentPath === path ? 'page' : undefined}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      if (path === currentPath) event.preventDefault();
                      setDrawer(false);
                    }}
                  >
                    <Icon strokeWidth={1.85} aria-hidden />
                    <span>{label(page)}</span>
                  </Link>
                );
              })}
            </section>
          ))}
        </nav>
        <footer className="mac-footer">
          <BackendSwitcher
            apiConfigs={apiConfigs}
            selectedIndex={selectedIndex}
            status={backendStatus}
            subtitle={version}
            onSelect={onSelectBackend}
          />
        </footer>
      </aside>

      <main className="mac-workspace" inert={overlay}>
        <header className="mac-toolbar">
          {!visible && (
            <button
              className="mac-show-sidebar"
              type="button"
              title={menuLabel}
              ref={toggle}
              aria-label={menuLabel}
              aria-expanded={visible}
              aria-controls="mac-sidebar"
              onClick={() => (narrow ? setDrawer(true) : setCollapsed(false))}
            >
              <PanelLeft />
            </button>
          )}
          <HistoryButtons />
          <h1>{current ? label(current) : t('dashboard')}</h1>
          <div className="mac-toolbar-items" ref={setToolbar} />
          <ThemeSwitcher unifiedIcon />
        </header>
        <MacToolbarTarget value={toolbar}>
          <div key={currentPath} className="mac-content" data-page={currentPath}>
            {children}
          </div>
        </MacToolbarTarget>
      </main>
    </div>
  );
}
