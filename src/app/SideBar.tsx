import { useAtomValue } from 'jotai';
import {
  Activity,
  ArrowLeftRight,
  Box,
  ChevronRight,
  Globe,
  Router,
  Scale,
  ScrollText,
  Settings,
} from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import { ThemeSwitcher } from '~/components/shared/ThemeSwitcher';
import { useSlidingIndicator } from '~/hooks/useSlidingIndicator';
import { useVersionNoSuspense } from '~/hooks/useVersion';
import { cn } from '~/lib/utils';
import type { ResolvedSkin } from '~/modules/skin';
import {
  clashAPIConfigAtom,
  clashAPIConfigsAtom,
  resolvedSkinAtom,
  selectClashAPIConfig,
  selectedClashAPIConfigIndexAtom,
} from '~/store/app';
import { ClashAPIConfig } from '~/types';

const META_LOGO_BG = "url('./logo.png')";
const SINGBOX_LOGO_BG =
  "url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAyNyIgaGVpZ2h0PSIxMTA5IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB4bWw6c3BhY2U9InByZXNlcnZlIiBvdmVyZmxvdz0iaGlkZGVuIj4KICA8ZGVmcz4KICAgIDxmaWx0ZXIgaWQ9ImZ4MCIgeD0iLTEwJSIgeT0iLTEwJSIgd2lkdGg9IjEyMCUiIGhlaWdodD0iMTIwJSIgZmlsdGVyVW5pdHM9InVzZXJTcGFjZU9uVXNlIiBwcmltaXRpdmVVbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgICA8ZmVDb21wb25lbnRUcmFuc2ZlciBjb2xvci1pbnRlcnBvbGF0aW9uLWZpbHRlcnM9InNSR0IiPgogICAgICAgIDxmZUZ1bmNSIHR5cGU9ImRpc2NyZXRlIiB0YWJsZVZhbHVlcz0iMCAwIiAvPgogICAgICAgICAgPGZlRnVuY0cgdHlwZT0iZGlzY3JldGUiIHRhYmxlVmFsdWVzPSIwIDAiIC8+CiAgICAgICAgICA8ZmVGdW5jQiB0eXBlPSJkaXNjcmV0ZSIgdGFibGVWYWx1ZXM9IjAgMCIgLz4KICAgICAgICAgIDxmZUZ1bmNBIHR5cGU9ImxpbmVhciIgc2xvcGU9IjAuNCIgaW50ZXJjZXB0PSIwIiAvPgogICAgICA8L2ZlQ29tcG9uZW50VHJhbnNmZXI+CiAgICAgICAgPGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iNC41ODMzMyA0LjU4MzMzIiAvPgogICAgPC9maWx0ZXI+CiAgICAgIDxjbGlwUGF0aCBpZD0iY2xpcDEiPgogICAgICA8cmVjdCB4PSI2OTIiIHk9Ijg1NSIgd2lkdGg9IjEwMjciIGhlaWdodD0iMTEwOSIgLz4KICAgIDwvY2xpcFBhdGg+CiAgICAgIDxjbGlwUGF0aCBpZD0iY2xpcDIiPgogICAgICA8cmVjdCB4PSItMiIgeT0iLTIiIHdpZHRoPSI1NDEiIGhlaWdodD0iNzg2IiAvPgogICAgPC9jbGlwUGF0aD4KICAgICAgPGNsaXBQYXRoIGlkPSJjbGlwMyI+CiAgICAgIDxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSI1MzUiIGhlaWdodD0iNzgyIiAvPgogICAgPC9jbGlwUGF0aD4KICA8L2RlZnM+CiAgICA8ZyBjbGlwLXBhdGg9InVybCgjY2xpcDEpIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtNjkyIC04NTUpIj4KICAgIDxwYXRoIGQ9Ik02OTIgMTE5MSA2OTIgMTU3NS42OUM2OTIgMTY0MC40MSA3MzEuNDk5IDE2NTEuMTkgNzMxLjQ5OSAxNjUxLjE5TDExNDguMDMgMTkzMS42MkMxMjEyLjY2IDE5NzQuNzcgMTE5NC43MSAxODgxLjI5IDExOTQuNzEgMTg4MS4yOUwxMTk0LjcxIDE1MjguOTYgNjkyIDExOTFaIiBmaWxsPSIjMzc0NzRGIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIC8+CiAgICAgICAgPGcgY2xpcC1wYXRoPSJ1cmwoI2NsaXAyKSIgZmlsdGVyPSJ1cmwoI2Z4MCkiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDExODQgMTE4MikiPgogICAgICA8ZyBjbGlwLXBhdGg9InVybCgjY2xpcDMpIj4KICAgICAgICA8cGF0aCBkPSJNNTIwLjQ4MiAxNS40ODE5IDUyMC40ODIgNDAwLjE3NkM1MjAuNDgyIDQ2NC44OSA0ODAuOTgzIDQ3NS42NzYgNDgwLjk4MyA0NzUuNjc2IDQ4MC45ODMgNDc1LjY3NiAxMjkuMDg2IDcxMi45NjMgNjQuNDUyMyA3NTYuMTA2LTAuMTgxODE0IDc5OS4yNSAxNy43NzIxIDcwNS43NzMgMTcuNzcyMSA3MDUuNzczTDE3Ljc3MjEgMzUzLjQzNyA1MjAuNDgyIDE1LjQ4MTlaIiBmaWxsPSIjNDU1QTY0IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIC8+CiAgICAgIDwvZz4KICAgIDwvZz4KICAgICAgICA8cGF0aCBkPSJNMTY5OCAxMTkxIDE2OTggMTU3NS42OUMxNjk4IDE2NDAuNDEgMTY1OC41IDE2NTEuMTkgMTY1OC41IDE2NTEuMTkgMTY1OC41IDE2NTEuMTkgMTMwNi42IDE4ODguNDggMTI0MS45NyAxOTMxLjYyIDExNzcuMzQgMTk3NC43NyAxMTk1LjI5IDE4ODEuMjkgMTE5NS4yOSAxODgxLjI5TDExOTUuMjkgMTUyOC45NiAxNjk4IDExOTFaIiBmaWxsPSIjNDU1QTY0IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIC8+CiAgICAgICAgPHBhdGggZD0iTTEyNDEuNzEgODY4LjQ3M0MxMjEyLjk2IDg1MC41MDkgMTE2OS44NSA4NTAuNTA5IDExNDQuNyA4NjguNDczTDcxMy41NTcgMTE2My4wN0M2ODQuODE0IDExODEuMDQgNjg0LjgxNCAxMjEzLjM3IDcxMy41NTcgMTIzMS4zM0wxMTQ0LjcgMTUyOS41M0MxMTczLjQ0IDE1NDcuNDkgMTIxNi41NiAxNTQ3LjQ5IDEyNDEuNzEgMTUyOS41M0wxNjc2LjQ0IDEyMjcuNzRDMTcwNS4xOSAxMjA5Ljc4IDE3MDUuMTkgMTE3Ny40NCAxNjc2LjQ0IDExNTkuNDhMMTI0MS43MSA4NjguNDczWiIgZmlsbD0iIzU0NkU3QSIgZmlsbC1ydWxlPSJldmVub2RkIiAvPgogICAgICAgIDxwYXRoIGQ9Ik0xMTk1IDE5NDlDMTE3My40IDE5NDkgMTE1OSAxOTM1LjE5IDExNTkgMTkxNy45MkwxMTU5IDE1MzEuMDhDMTE1OSAxNTEzLjgyIDExNzMuNCAxNTAwIDExOTUgMTUwMCAxMjE2LjYgMTUwMCAxMjMxIDE1MTMuODIgMTIzMSAxNTMxLjA4TDEyMzEgMTkxNC40NkMxMjMxIDE5MzUuMTkgMTIxNi42IDE5NDkgMTE5NSAxOTQ5WiIgZmlsbD0iIzU0NkU3QSIgZmlsbC1ydWxlPSJldmVub2RkIiAvPgogICAgICAgIDxwYXRoIGQ9Ik0xNTUzLjkyIDE0MzUuOTJDMTU1My45MiAxNDcxLjg5IDE1NTcuNSAxNDg2LjI3IDE1MTguMDMgMTUxMS40NUwxNDI4LjMyIDE1NjguOTlDMTM4OC44NSAxNTk0LjE3IDEzNzQuNSAxNTcyLjU5IDEzNzQuNSAxNTQwLjIyTDEzNzQuNSAxNDQ2LjcxQzEzNzQuNSAxNDM5LjUyIDEzNzQuNSAxNDM1LjkyIDEzNjMuNzMgMTQyOC43MyAxMjcwLjQzIDEzNjMuOTkgOTExLjU5MSAxMTE1Ljg0IDg0NyAxMDY5LjA5TDEwMTIuMDcgOTU0QzEwNTguNzIgOTgyLjc3MiAxMzk5LjYxIDEyMDkuMzUgMTUzOS41NiAxMzA2LjQ1IDE1NDYuNzQgMTMxMC4wNSAxNTUwLjMzIDEzMTcuMjQgMTU1MC4zMyAxMzIwLjg0TDE1NTAuMzMgMTQzNS45MloiIGZpbGw9IiM5OUFBQjUiIGZpbGwtcnVsZT0iZXZlbm9kZCIgLz4KICAgICAgICA8cGF0aCBkPSJNMTU0My40MSAxMzEwLjIxQzEzOTkuODIgMTIxMy4xNyAxMDU4Ljc5IDk4Ni43NTIgMTAxNS43MiA5NThMOTUxLjEwMyA5OTcuNTM0IDg0NyAxMDY5LjQxQzkxMS42MTUgMTExNi4xNCAxMjcwLjU5IDEzNjAuNTMgMTM2My45MiAxNDI1LjIyIDEzNzEuMSAxNDI4LjgxIDEzNzEuMSAxNDMyLjQxIDEzNzEuMSAxNDM2TDE1NDcgMTMxMy44QzE1NDcgMTMxMy44IDE1NDcgMTMxMC4yMSAxNTQzLjQxIDEzMTAuMjFaIiBmaWxsPSIjQ0NENkREIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIC8+CiAgICAgICAgPHBhdGggZD0iTTE1NTQuOSAxNDM1LjQ4IDE1NTQuOSAxMzI0LjE5QzE1NTQuOSAxMzE3LjAxIDE1NTEuMyAxMzEzLjQyIDE1NDQuMTEgMTMwOS44MyAxNDAwLjI4IDEyMTIuODkgMTA1OC42NyA5ODYuNzIxIDEwMTUuNTEgOTU4TDk0MCAxMDA4LjI2QzEwNjIuMjYgMTA5MC44MyAxMzg5LjQ5IDEzMDYuMjQgMTQ3NS43OSAxMzY3LjI3IDE0ODYuNTggMTM3NC40NSAxNDg2LjU4IDEzODEuNjMgMTQ4Ni41OCAxMzg1LjIyTDE0ODYuNTggMTUzNiAxNTIyLjU0IDE1MTAuODdDMTU1OC41IDE0ODUuNzQgMTU1NC45IDE0NjcuNzkgMTU1NC45IDE0MzUuNDhaIiBmaWxsPSIjQ0NENkREIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIC8+CiAgICAgICAgPHBhdGggZD0iTTE1NDMuMjMgMTMwOS45NUMxMzk5LjYgMTIxMi45OCAxMDU4LjQ5IDk4Ni43MzEgMTAxNS40IDk1OEw5NDAgMTAwOC4yOEMxMDYyLjA4IDEwOTAuODggMTM4OC44MyAxMzA2LjM2IDE0NzUuMDEgMTM2Ny40MSAxNDc1LjAxIDEzNjcuNDEgMTQ3OC42IDEzNzEgMTQ3OC42IDEzNzFMMTU1NCAxMzE3LjEzQzE1NDYuODIgMTMxMy41NCAxNTQ2LjgyIDEzMDkuOTUgMTU0My4yMyAxMzA5Ljk1WiIgZmlsbD0iI0UxRThFRCIgZmlsbC1ydWxlPSJldmVub2RkIiAvPgogIDwvZz4KPC9zdmc+')";

const navIcons = {
  activity: Activity,
  globe: Globe,
  command: Scale,
  link: ArrowLeftRight,
  file: ScrollText,
  settings: Settings,
};

interface SideBarRowProps {
  isActive: boolean;
  to: string;
  iconId: keyof typeof navIcons;
  labelText: string;
  skin: ResolvedSkin;
}

const SideBarRow = React.memo(function SideBarRow({
  isActive,
  to,
  iconId,
  labelText,
  skin,
}: SideBarRowProps) {
  const Icon = navIcons[iconId];
  const isIphone = skin === 'iphone';
  const isGraphite = skin === 'graphite-lavender';
  const isOpenWrt = skin === 'openwrt';

  return (
    <Link
      to={to}
      className={cn(
        'group relative z-1 mx-2.5 my-0.5 flex items-center px-3 py-2 no-underline transition-[background-color,color,transform] duration-150 ease-out motion-reduce:transition-none',
        isOpenWrt ? 'mx-2 rounded-[4px] py-2' : isIphone ? 'rounded-[14px] py-2.5' : 'rounded-[8px]',
        isIphone
          ? 'max-[768px]:m-0 max-[768px]:flex-1 max-[768px]:flex-col max-[768px]:justify-center max-[768px]:gap-0.5 max-[768px]:rounded-[20px] max-[768px]:px-1 max-[768px]:py-1.5'
          : 'max-[768px]:m-0 max-[768px]:flex-1 max-[768px]:flex-row max-[768px]:justify-center max-[768px]:rounded-[var(--sidebar-indicator-radius)] max-[768px]:px-3 max-[768px]:py-2',
        isActive
          ? 'text-[var(--fg-sidebar-active)] hover:bg-transparent hover:text-[var(--fg-sidebar-active)] max-[768px]:text-primary max-[768px]:hover:text-primary'
          : 'text-foreground hover:bg-accent hover:text-foreground-strong',
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      {isGraphite && (
        <ChevronRight
          className={cn(
            'mr-1.5 size-3.5 shrink-0 transition-opacity duration-150 max-[768px]:hidden',
            isActive ? 'opacity-100 text-primary' : 'opacity-0',
          )}
          strokeWidth={2.2}
          aria-hidden="true"
        />
      )}
      <Icon
        strokeWidth={isActive ? 2.2 : 1.8}
        className={cn(
          'shrink-0 transition-transform duration-150 ease-out group-active:scale-[0.92] motion-reduce:transition-none',
          isIphone ? 'size-[19px] max-[768px]:size-[20px]' : 'size-[18px]',
          isActive && !isIphone && 'max-[768px]:scale-110',
        )}
        aria-hidden="true"
      />
      <div
        className={cn(
          isIphone
            ? 'pl-3 text-[0.9rem] max-[768px]:pl-0 max-[768px]:text-[10px] max-[768px]:leading-[1.15] max-[768px]:tracking-[-0.01em] max-[768px]:truncate max-[768px]:max-w-full'
            : 'pl-3 text-[0.875rem] max-[768px]:hidden',
          isActive ? 'font-semibold' : 'font-medium',
        )}
      >
        {labelText}
      </div>
    </Link>
  );
});

const pages: Array<Omit<SideBarRowProps, 'isActive' | 'skin'>> = [
  {
    to: '/home',
    iconId: 'activity',
    labelText: 'Overview',
  },
  {
    to: '/proxies',
    iconId: 'globe',
    labelText: 'Proxies',
  },
  {
    to: '/rules',
    iconId: 'command',
    labelText: 'Rules',
  },
  {
    to: '/connections',
    iconId: 'link',
    labelText: 'Conns',
  },
  {
    to: '/logs',
    iconId: 'file',
    labelText: 'Logs',
  },
  {
    to: '/configs',
    iconId: 'settings',
    labelText: 'Config',
  },
];

export default function SideBar() {
  const apiConfig = useAtomValue(clashAPIConfigAtom);
  const apiConfigs = useAtomValue(clashAPIConfigsAtom);
  const selectedClashAPIConfigIndex = useAtomValue(selectedClashAPIConfigIndexAtom);
  const skin = useAtomValue(resolvedSkinAtom);
  const { t } = useTranslation();
  const location = useLocation();
  const { containerRef, indicatorRef } = useSlidingIndicator('[aria-current="page"]');

  const version = useVersionNoSuspense(apiConfig);
  const backendStatus = !version ? 'checking' : version.version ? 'connected' : 'unreachable';
  const onSelectBackend = React.useCallback(
    (config: ClashAPIConfig) => selectClashAPIConfig(config),
    [],
  );

  const isIphone = skin === 'iphone';
  const isMac = skin === 'mac';
  const isOpenWrt = skin === 'openwrt';
  const isGlassDesktop = isIphone || isMac;

  return (
    <aside
      className={cn(
        'relative shrink-0 border-r border-chrome-border bg-chrome',
        isMac ? 'w-[200px] min-w-[200px]' : 'w-[192px] min-w-[192px]',
        isGlassDesktop && 'backdrop-blur-[28px] backdrop-saturate-[180%]',
        isIphone
          ? 'max-[768px]:pointer-events-none max-[768px]:fixed max-[768px]:inset-x-0 max-[768px]:top-auto max-[768px]:bottom-0 max-[768px]:z-[100] max-[768px]:w-full max-[768px]:min-w-0 max-[768px]:border-r-0 max-[768px]:bg-transparent max-[768px]:px-3 max-[768px]:pt-1 max-[768px]:pb-[max(10px,env(safe-area-inset-bottom))] max-[768px]:backdrop-blur-none max-[768px]:backdrop-saturate-100'
          : 'max-[768px]:fixed max-[768px]:inset-x-0 max-[768px]:top-0 max-[768px]:z-[100] max-[768px]:w-full max-[768px]:min-w-0 max-[768px]:border-r-0 max-[768px]:bg-background max-[768px]:px-4 max-[768px]:pt-[max(8px,env(safe-area-inset-top))] max-[768px]:pb-2 max-[768px]:backdrop-blur-none max-[768px]:backdrop-saturate-100',
      )}
    >
      {isOpenWrt ? (
        <div className="mb-3 flex items-center gap-2.5 border-b border-chrome-border px-4 py-3.5 max-[768px]:hidden">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-primary text-primary-foreground">
            <Router className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[0.9rem] font-bold leading-tight text-foreground-strong">
              OpenWrt LuCI
            </div>
            <div className="truncate font-mono text-[0.7rem] text-muted-foreground">
              {version?.core ? `${version.core} · yacd` : 'yacd'}
            </div>
          </div>
        </div>
      ) : (
        <div
          className="mt-3 mb-2 h-[104px] bg-[length:72px] bg-center bg-no-repeat max-[768px]:hidden"
          style={{
            backgroundImage: version?.core === 'sing-box' ? SINGBOX_LOGO_BG : META_LOGO_BG,
          }}
        />
      )}

      <nav
        aria-label="Primary"
        className={cn(
          'relative',
          isIphone
            ? 'max-[768px]:pointer-events-auto max-[768px]:flex max-[768px]:items-center max-[768px]:justify-around max-[768px]:rounded-[28px] max-[768px]:border max-[768px]:border-chrome-border max-[768px]:bg-chrome max-[768px]:px-1.5 max-[768px]:py-1 max-[768px]:backdrop-blur-[28px] max-[768px]:backdrop-saturate-[200%] max-[768px]:shadow-[0_10px_32px_rgba(0,0,0,0.22),0_1px_0_rgba(255,255,255,0.12)_inset]'
            : 'max-[768px]:flex max-[768px]:items-center max-[768px]:justify-around max-[768px]:overflow-visible max-[768px]:rounded-[var(--border-radius)] max-[768px]:border max-[768px]:border-separator max-[768px]:bg-[var(--color-bg-sidebar)] max-[768px]:px-2 max-[768px]:py-1.5 max-[768px]:shadow-card',
        )}
        ref={containerRef}
      >
        <div
          className={cn(
            'pointer-events-none absolute top-0 left-0 z-0 box-border rounded-[var(--sidebar-indicator-radius)] border border-[var(--bd-sidebar-active)] bg-[var(--bg-sidebar-active)] opacity-0 shadow-[var(--shadow-sidebar-active)] will-change-transform data-[animate=true]:transition-[transform,width,height] data-[animate=true]:duration-[280ms] data-[animate=true]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:data-[animate=true]:transition-none',
            isIphone
              ? 'max-[768px]:rounded-[20px] max-[768px]:border-transparent max-[768px]:bg-[var(--bg-sidebar-mobile-active)] max-[768px]:shadow-none'
              : 'max-[768px]:border-transparent max-[768px]:bg-[var(--bg-sidebar-mobile-active)] max-[768px]:shadow-none',
          )}
          ref={indicatorRef}
          aria-hidden="true"
        />
        {pages.map(({ to, iconId, labelText }) => (
          <SideBarRow
            key={to}
            to={to}
            isActive={location.pathname === to}
            iconId={iconId}
            labelText={t(labelText)}
            skin={skin}
          />
        ))}
      </nav>

      <div className="absolute right-3 bottom-3 left-3 flex flex-col gap-2 max-[768px]:hidden">
        <BackendSwitcher
          apiConfigs={apiConfigs}
          selectedIndex={selectedClashAPIConfigIndex}
          status={backendStatus}
          onSelect={onSelectBackend}
        />
        <div className="flex min-w-0 items-center gap-2">
          <ThemeSwitcher />
          {version?.version ? (
            <span
              className="flex min-w-0 items-center gap-1.5 text-[0.8125rem] tabular-nums text-muted-foreground"
              title={version.version}
            >
              <Box className="size-[15px] shrink-0" />
              <span className="truncate">{version.version}</span>
            </span>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
