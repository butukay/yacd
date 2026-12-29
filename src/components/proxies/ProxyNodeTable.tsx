import { RotateCw } from 'lucide-react';
import { useId, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { HighlightedText } from '~/components/shared/HighlightedText';
import { getProxyLatency } from '~/modules/proxies/utils';
import type { DelayMapping, ProxiesMapping, ProxyItem } from '~/store/types';

export type ProxySectionProps = {
  name: string;
  filter: string[];
  type: string;
  isOpen: boolean;
  toggle: () => void;
  onTest: () => void;
  isTesting: boolean;
  actions?: ReactNode;
  description?: ReactNode;
  group?: ProxyItem;
  currentPath?: string | null;
  currentLatency?: number;
  groupByProvider?: boolean;
  all: string[];
  proxies: ProxiesMapping;
  delay: DelayMapping;
  isSelectable?: boolean;
  itemOnTapCallback?: (name: string) => void;
  onTestLatency: (name: string, providerName?: string) => void;
};

export function ProxyNodeTable({
  mac = false,
  filter,
  name,
  all,
  proxies,
  delay,
  group,
  groupByProvider,
  isSelectable,
  itemOnTapCallback,
  onTestLatency,
}: ProxySectionProps & { mac?: boolean }) {
  const { t } = useTranslation();
  const radioName = useId();
  // One radio group spans all provider sections of this outbound group.
  const sections = useMemo(() => {
    if (!groupByProvider) return [['', all] as const];
    const providers = new Map<string, string[]>();
    for (const key of all) {
      const provider = proxies[key]?.providerName ?? '';
      const members = providers.get(provider);
      if (members) members.push(key);
      else providers.set(provider, [key]);
    }
    return [...providers];
  }, [all, groupByProvider, proxies]);

  if (!all.length) return <p role="status">{t('switcher_no_nodes')}</p>;
  return (
    <table className={mac ? 'mac-proxy-table' : 'luci-table luci-proxy-table'} aria-label={name}>
      <thead>
        <tr>
          <th scope="col">{t('sort_name')}</th>
          <th scope="col">{t('c_type')}</th>
          <th scope="col">{t('sort_latency')}</th>
          <th scope="col">
            <span className={mac ? 'sr-only' : undefined}>{t('proxy_actions')}</span>
          </th>
        </tr>
      </thead>
      {sections.map(([provider, members]) => (
        <tbody key={provider}>
          {provider && (
            <tr>
              <th colSpan={4} scope="rowgroup">
                {provider} · {t('node_qty', { n: members.length, count: members.length })}
              </th>
            </tr>
          )}
          {members.map((nodeName) => {
            const node = proxies[nodeName];
            const active = group?.now === nodeName;
            const label = (
              <span>
                {mac && filter.length ? (
                  <HighlightedText text={nodeName} terms={filter} />
                ) : (
                  nodeName
                )}
              </span>
            );
            const latency = getProxyLatency(proxies, delay, nodeName);
            const failed = latency?.failed || latency?.number === 0;
            const canPin =
              active && !group?.fixed && ['URLTest', 'Fallback'].includes(group?.type ?? '');
            return (
              <tr className="yacd-proxy-node" key={nodeName} data-current={active}>
                <td>
                  {isSelectable ? (
                    <label>
                      <input
                        type="radio"
                        name={radioName}
                        value={nodeName}
                        checked={active}
                        onChange={() => itemOnTapCallback?.(nodeName)}
                        onKeyDown={
                          mac
                            ? (e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  e.currentTarget.click();
                                }
                              }
                            : undefined
                        }
                        onClick={canPin ? () => itemOnTapCallback?.(nodeName) : undefined}
                      />
                      {label}
                    </label>
                  ) : (
                    label
                  )}
                  {node?.now && <small>{node.now}</small>}
                </td>
                <td>
                  {node?.type ?? '—'}
                  {node?.udp && (node.xudp ? ' · XUDP' : ' · UDP')}
                  {node?.tfo && ' · TFO'}
                </td>
                <td className="yacd-latency" data-failed={!!failed}>
                  {latency?.testing
                    ? t('testing')
                    : failed
                      ? t('proxy_timeout')
                      : latency?.number
                        ? `${latency.number} ms`
                        : '—'}
                </td>
                <td>
                  <button
                    className={mac ? 'mac-node-test' : 'luci-btn'}
                    title={t('Test Latency')}
                    type="button"
                    aria-label={`${t('Test Latency')} · ${nodeName}`}
                    disabled={latency?.testing}
                    onClick={() => onTestLatency(nodeName, node?.providerName)}
                  >
                    {mac ? <RotateCw size={14} aria-hidden /> : t('test_connection')}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}
