import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { REPO_URL } from '~/misc/constants';

import AppLogo from './AppLogo';
import { ThemeSwitcher } from './ThemeSwitcher';

type Props = {
  currentPath: string;
  navigation: ReactNode;
  backend?: ReactNode;
  version?: string;
  children: ReactNode;
};

export function LuciLayout({ currentPath, navigation, backend, version, children }: Props) {
  const { t } = useTranslation();
  return (
    <div className="luci-shell" data-page={currentPath}>
      <header className="luci-navbar">
        <div className="luci-bar">
          {backend ? (
            <Link className="luci-brand" to="/home">
              <AppLogo size={20} />
              {t('app_name')}
            </Link>
          ) : (
            <span className="luci-brand">
              <AppLogo size={20} />
              {t('app_name')}
            </span>
          )}
          <nav className="luci-nav">{navigation}</nav>
          <div className="luci-tools">
            <ThemeSwitcher />
            {backend}
          </div>
        </div>
      </header>
      <div key={currentPath} className="luci-body">
        <main data-page={currentPath} className="luci-content">
          {children}
        </main>
        <footer className="luci-footer">
          <span>
            {t('luci_powered_by')}{' '}
            <a href={REPO_URL} target="_blank" rel="noreferrer">
              <AppLogo size={20} />
              {t('app_name')} {__VERSION__}
            </a>
          </span>
          {version && <span>{version}</span>}
        </footer>
      </div>
    </div>
  );
}
