import { useAtomValue } from 'jotai';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { useVersionNoSuspense } from '~/hooks/useVersion';
import {
  clashAPIConfigAtom,
  clashAPIConfigsAtom,
  resolvedSkinAtom,
  selectClashAPIConfig,
  selectedClashAPIConfigIndexAtom,
} from '~/store/app';
import type { ClashAPIConfig } from '~/types';

import { GraphiteLavenderShell } from './skins/GraphiteLavenderShell';
import { IphoneShell } from './skins/IphoneShell';
import { MacShell } from './skins/MacShell';
import { OpenWrtShell } from './skins/OpenWrtShell';
import type { NavPageItem, SkinShellProps } from './skins/types';

const PAGE_DEFS: Array<{ to: string; iconId: NavPageItem['iconId']; labelKey: string }> = [
  { to: '/home', iconId: 'activity', labelKey: 'Overview' },
  { to: '/proxies', iconId: 'globe', labelKey: 'Proxies' },
  { to: '/rules', iconId: 'command', labelKey: 'Rules' },
  { to: '/connections', iconId: 'link', labelKey: 'Conns' },
  { to: '/logs', iconId: 'file', labelKey: 'Logs' },
  { to: '/configs', iconId: 'settings', labelKey: 'Config' },
];

export function SkinShell({ children }: { children: React.ReactNode }) {
  const apiConfig = useAtomValue(clashAPIConfigAtom);
  const apiConfigs = useAtomValue(clashAPIConfigsAtom);
  const selectedIndex = useAtomValue(selectedClashAPIConfigIndexAtom);
  const skin = useAtomValue(resolvedSkinAtom);
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const version = useVersionNoSuspense(apiConfig);
  const backendStatus = !version ? 'checking' : version.version ? 'connected' : 'unreachable';
  const onSelectBackend = React.useCallback(
    (config: ClashAPIConfig) => selectClashAPIConfig(config),
    [],
  );

  const pages = React.useMemo<NavPageItem[]>(
    () => PAGE_DEFS.map((p) => ({ to: p.to, iconId: p.iconId, label: t(p.labelKey) })),
    [t],
  );

  const shellProps: SkinShellProps = {
    pages,
    currentPath: pathname,
    apiConfigs,
    selectedIndex,
    backendStatus,
    onSelectBackend,
    coreName: version?.core,
    coreVersion: version?.version,
    children,
  };

  switch (skin) {
    case 'iphone':
      return <IphoneShell {...shellProps} />;
    case 'mac':
      return <MacShell {...shellProps} />;
    case 'openwrt':
      return <OpenWrtShell {...shellProps} />;
    case 'graphite-lavender':
    default:
      return <GraphiteLavenderShell {...shellProps} />;
  }
}
