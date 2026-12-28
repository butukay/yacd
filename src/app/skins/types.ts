import type * as React from 'react';

import type { ClashAPIConfigWithAddedAt } from '~/store/types';
import type { ClashAPIConfig } from '~/types';

export type NavIconId = 'activity' | 'globe' | 'command' | 'link' | 'file' | 'settings';

export interface NavPageItem {
  to: string;
  iconId: NavIconId;
  label: string;
}

export interface SkinShellProps {
  pages: NavPageItem[];
  currentPath: string;
  apiConfigs: ClashAPIConfigWithAddedAt[];
  selectedIndex: number;
  backendStatus: 'checking' | 'connected' | 'unreachable';
  onSelectBackend: (config: ClashAPIConfig) => void;
  coreName?: string;
  coreVersion?: string;
  children: React.ReactNode;
}
