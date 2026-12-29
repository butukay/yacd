import { useTranslation } from 'react-i18next';

import Collapsible from '~/components/shared/Collapsible';

import { ProxyNodeTable, type ProxySectionProps } from './ProxyNodeTable';

export function LuciProxySection(props: ProxySectionProps) {
  const { t } = useTranslation();
  const {
    name,
    type,
    group,
    isOpen,
    toggle,
    onTest,
    isTesting,
    actions,
    description,
    all,
    currentPath,
    currentLatency,
  } = props;

  return (
    <section className="yacd-proxy-card luci-proxy-section">
      <div className="luci-proxy-heading">
        <h3>
          <button
            type="button"
            className="yacd-proxy-header"
            aria-expanded={isOpen}
            onClick={toggle}
          >
            <span>{name}</span>
          </button>
        </h3>
        <div className="luci-proxy-tools">
          {actions}
          <button className="luci-btn" type="button" disabled={isTesting} onClick={onTest}>
            {isTesting ? t('testing') : t('Test Latency')}
          </button>
        </div>
      </div>
      <p className="luci-proxy-summary">
        <span>{type}</span>
        <span>{t('node_qty', { n: all.length, count: all.length })}</span>
        {currentPath && (
          <span>
            {t('Active')}: <strong>{currentPath}</strong>
            {currentLatency ? ` (${currentLatency} ms)` : null}
          </span>
        )}
        {group?.fixed && <span title={t('group_fixed_tip')}>{t('group_fixed')}</span>}
      </p>
      {description}
      <Collapsible isOpen={isOpen}>
        <ProxyNodeTable {...props} />
      </Collapsible>
    </section>
  );
}
