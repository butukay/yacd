import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { BackendSwitcher } from '~/components/backend/BackendSwitcher';
import { LuciLayout } from '~/components/shared/LuciLayout';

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
  const statusLabel = {
    checking: t('backend_checking'),
    connected: t('backend_test_ok'),
    unreachable: t('backend_offline'),
  }[backendStatus];
  const version =
    coreName && coreVersion && !coreVersion.toLowerCase().startsWith(coreName.toLowerCase())
      ? `${coreName} ${coreVersion}`
      : coreVersion;

  return (
    <LuciLayout
      currentPath={currentPath}
      version={version}
      navigation={pages.map(({ to, label }) => (
        <Link key={to} to={to} aria-current={currentPath === to ? 'page' : undefined}>
          {to === '/connections' ? t('Connections') : label}
        </Link>
      ))}
      backend={
        <div className="luci-backend">
          <BackendSwitcher
            apiConfigs={apiConfigs}
            selectedIndex={selectedIndex}
            status={backendStatus}
            statusIndicator={
              <span
                className="luci-status"
                role="status"
                data-status={backendStatus}
                title={version}
              >
                {statusLabel}
              </span>
            }
            onSelect={onSelectBackend}
          />
        </div>
      }
    >
      {children}
    </LuciLayout>
  );
}
