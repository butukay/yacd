import { ChevronRight, Gauge, LoaderCircle, Pin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Collapsible from '~/components/shared/Collapsible';
import { HighlightedText } from '~/components/shared/HighlightedText';

import { ProxyNodeTable, type ProxySectionProps } from './ProxyNodeTable';

export function MacProxySection(props: ProxySectionProps) {
  const { t } = useTranslation();
  const {
    name,
    filter,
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
    <section className="yacd-proxy-card mac-proxy-section">
      <div className="mac-proxy-heading">
        <h3>
          <button
            type="button"
            className="yacd-proxy-header"
            aria-expanded={isOpen}
            onClick={toggle}
          >
            <ChevronRight className="mac-disclosure" size={16} strokeWidth={2.6} aria-hidden />
            <span className="mac-proxy-label">
              <strong>
                <HighlightedText text={name} terms={filter} />
              </strong>
              <span>
                {type} · {t('node_qty', { n: all.length, count: all.length })}
              </span>
            </span>
            {currentPath && (!isOpen || !group?.now || !all.includes(group.now)) && (
              <span className="mac-proxy-current" title={currentPath}>
                {group?.fixed && <Pin size={13} aria-label={t('group_fixed')} />}
                <span>{currentPath}</span>
                {currentLatency ? <span>{currentLatency} ms</span> : null}
              </span>
            )}
          </button>
        </h3>
        <div className="mac-proxy-actions">
          {actions}
          <button
            className="mac-proxy-action"
            type="button"
            onClick={onTest}
            aria-label={t('Test Latency')}
            title={t('Test Latency')}
            disabled={isTesting}
          >
            {isTesting ? <LoaderCircle size={16} aria-hidden /> : <Gauge size={16} aria-hidden />}
            <span>{isTesting ? t('testing') : t('Test Latency')}</span>
          </button>
        </div>
      </div>
      {description}
      <Collapsible isOpen={isOpen}>
        <ProxyNodeTable {...props} mac />
      </Collapsible>
    </section>
  );
}
