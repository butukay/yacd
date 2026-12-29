import { ChevronRight, Pin } from 'lucide-react';
import { Fragment, memo, useMemo, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { HighlightedText } from '~/components/shared/HighlightedText';
import { getProxyLatency, NonProxyTypes } from '~/modules/proxies/utils';
import type { DelayMapping, ProxiesMapping, ProxyItem } from '~/store/types';

type Props = {
  all: string[];
  delay: DelayMapping;
  proxies: ProxiesMapping;
  group?: ProxyItem;
  groupByProvider?: boolean;
  filter: string[];
  isSelectable?: boolean;
  itemOnTapCallback?: (name: string) => void;
  onTestLatency: (name: string, providerName?: string) => void;
  onDrillGroup?: (name: string) => void;
  switchableGroups?: ReadonlySet<string>;
};

export const GraphiteProxyList = memo(function GraphiteProxyList({
  all,
  delay,
  proxies,
  group,
  groupByProvider,
  filter,
  isSelectable,
  itemOnTapCallback,
  onTestLatency,
  onDrillGroup,
  switchableGroups,
}: Props) {
  const { t } = useTranslation();
  const [cursor, setCursor] = useState<string>();
  const [order, setOrder] = useState<string[]>();
  // A test can re-sort the group while its latency button is under the pointer.
  // Keep the order until the user leaves, unless search or filtering changed the members.
  const sections = useMemo(() => {
    const previous = new Set(order);
    const frozen = order && all.length === previous.size && all.every((name) => previous.has(name));
    const map = new Map<string, string[]>();
    for (const name of frozen ? order : all) {
      const provider = groupByProvider ? (proxies[name]?.providerName ?? '') : '';
      const members = map.get(provider);
      if (members) members.push(name);
      else map.set(provider, [name]);
    }
    return [...map.entries()];
  }, [order, all, proxies, groupByProvider]);
  const names = useMemo(() => sections.flatMap(([, members]) => members), [sections]);
  const active = group?.now;
  const origin = active && names.includes(active) ? active : names[0];
  const current = cursor && names.includes(cursor) ? cursor : origin;

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const row = (event.target as HTMLElement).closest<HTMLElement>('.gl-node');
    if (!row) return;
    const index = Number(row.dataset.index);
    const next = {
      ArrowDown: Math.min(names.length - 1, index + 1),
      ArrowUp: Math.max(0, index - 1),
      Home: 0,
      End: names.length - 1,
      Escape: names.indexOf(origin),
    }[event.key];
    if (typeof next !== 'number' || (event.key === 'Escape' && current === origin)) return;
    event.preventDefault();
    event.stopPropagation();
    const target = event.currentTarget.querySelectorAll<HTMLButtonElement>('.gl-node-name')[next];
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }

  if (!names.length) return <div className="gl-empty">{t('switcher_no_nodes')}</div>;

  let index = 0;
  return (
    <div
      className="gl-node-list"
      role="group"
      aria-label={group?.name ?? t('providers')}
      onKeyDown={move}
      onFocus={() => setOrder((previous) => previous ?? all)}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget) &&
          !event.currentTarget.matches(':hover')
        )
          setOrder(undefined);
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setOrder((previous) => previous ?? all);
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.matches(':focus-within')) setOrder(undefined);
      }}
    >
      {sections.map(([provider, members]) => (
        <Fragment key={provider}>
          {provider && (
            <div className="gl-provider-heading">
              <span>{provider}</span>
              <code>{t('node_qty', { n: members.length })}</code>
            </div>
          )}
          {members.map((name) => {
            const proxy = proxies[name];
            const latency = getProxyLatency(proxies, delay, name);
            const failed = latency?.failed || latency?.number === 0;
            const canTest = proxy && !proxy.all && !NonProxyTypes.includes(proxy.type);
            const canDrill = switchableGroups?.has(name);
            const isCurrent = current === name;
            const isActive = active === name;
            const canPin = group && ['Fallback', 'URLTest'].includes(group.type) && !group.fixed;
            const canApply = isSelectable && (!isActive || canPin) && !failed;
            const tabIndex = isCurrent ? 0 : -1;
            const apply = () => {
              if (canApply) itemOnTapCallback?.(name);
            };
            const label = latency?.testing
              ? t('testing')
              : failed
                ? t('proxy_timeout', { defaultValue: 'Timeout' })
                : latency?.number
                  ? `${latency.number} ms`
                  : '—';
            return (
              <div
                className="gl-node"
                key={name}
                data-index={index++}
                data-current={isCurrent}
                data-active={isActive}
                onFocus={() => setCursor(name)}
              >
                <button
                  type="button"
                  className="gl-node-name"
                  title={name}
                  tabIndex={tabIndex}
                  aria-pressed={isSelectable ? isActive : undefined}
                  aria-disabled={isSelectable && failed ? true : undefined}
                  onClick={(event) => {
                    if (!isSelectable && canTest && !latency?.testing)
                      onTestLatency(name, proxy.providerName);
                    else if (event.detail === 0) apply();
                    else setCursor(name);
                  }}
                >
                  <span>
                    <HighlightedText text={name} terms={filter} />
                  </span>
                  {group?.fixed === name && <Pin aria-label={t('group_fixed')} size={13} />}
                  <span className="gl-node-protocol">
                    {proxy?.type === 'Shadowsocks' ? 'SS' : proxy?.type}
                    {proxy?.udp && (proxy.xudp ? ' · XUDP' : ' · UDP')}
                    {proxy?.tfo && ' · TFO'}
                    {proxy?.now && ` › ${proxy.now}`}
                  </span>
                </button>
                {canApply && isCurrent && cursor === name && (
                  <button
                    type="button"
                    className="gl-apply"
                    onClick={(event) => {
                      event.currentTarget.parentElement
                        ?.querySelector('button')
                        ?.focus({ preventScroll: true });
                      apply();
                    }}
                  >
                    {t('proxy_apply', { defaultValue: 'Apply' })}
                  </button>
                )}
                {canDrill && (
                  <button
                    className="gl-drill"
                    type="button"
                    tabIndex={tabIndex}
                    aria-label={t('switcher_enter_group', { group: name })}
                    onClick={() => onDrillGroup?.(name)}
                  >
                    <ChevronRight size={16} />
                  </button>
                )}
                <button
                  type="button"
                  className="gl-node-delay"
                  tabIndex={tabIndex}
                  disabled={!canTest}
                  aria-busy={latency?.testing}
                  aria-label={canTest ? `${t('Test Latency')} · ${name} · ${label}` : undefined}
                  title={canTest ? t('Test Latency') : undefined}
                  onClick={() => {
                    if (!latency?.testing) onTestLatency(name, proxy?.providerName);
                  }}
                >
                  {label}
                </button>
              </div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
});
