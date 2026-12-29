import React from 'react';
import { useTranslation } from 'react-i18next';

import AppLogo from '~/components/shared/AppLogo';
import SvgGithub from '~/components/shared/SvgGithub';
import { REPO_SLUG, REPO_URL } from '~/misc/constants';

const linkClass =
  'inline-flex items-center text-muted-foreground hover:text-primary active:text-primary [&_svg]:mr-[5px]';

type Props = {
  message?: string;
  detail?: string;
};

// The boundary sits above the router and keeps its error state, so changing the hash alone
// would leave this page up; reload onto /backend, which doesn't mount the data pages.
function openBackendSettings(e: React.MouseEvent) {
  e.preventDefault();
  window.location.hash = '#/backend';
  window.location.reload();
}

function ErrorBoundaryFallback({ message, detail }: Props) {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 overflow-hidden bg-background p-5 text-center text-foreground">
      <div className="flex items-center justify-center p-10">
        <AppLogo size={108} />
      </div>
      {message ? <h1>{message}</h1> : null}
      {detail ? <p>{detail}</p> : null}
      <p>
        <a className={linkClass} href="#/backend" onClick={openBackendSettings}>
          {t('switch_backend')}
        </a>
      </p>
      <p>
        <a className={linkClass} href={REPO_URL}>
          <SvgGithub width={16} height={16} />
          {REPO_SLUG}
        </a>
      </p>
    </div>
  );
}

export default ErrorBoundaryFallback;
