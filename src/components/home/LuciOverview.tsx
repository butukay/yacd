import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useVersionNoSuspense } from '~/hooks/useVersion';
import { luciChartColors } from '~/misc/chart';
import prettyBytes from '~/misc/pretty-bytes';
import {
  CHART_WINDOW,
  useChartTheme,
  useConnectionSummary,
  useMemoryStream,
  useRulesCount,
  useTrafficStream,
} from '~/modules/home/hooks';
import { formatClockTime, formatCount, formatTrafficRate } from '~/modules/home/utils';
import type { ClashAPIConfig } from '~/types';

import MemoryChart, { type MemoryHoverSample } from './MemoryChart';
import TrafficChart, { type TrafficChartHandle, type TrafficHoverSample } from './TrafficChart';

type Props = { apiConfig: ClashAPIConfig; styleIndex: number };

function LuciMemory({ apiConfig, styleIndex }: Props) {
  const { t } = useTranslation();
  const { stream, latest, peak, isLoading } = useMemoryStream(apiConfig);
  const [sample, setSample] = useState<MemoryHoverSample | null>(null);
  const used = sample?.inuse ?? latest;
  const limit = stream.samples.at(-1)?.oslimit ?? 0;
  const percent = limit > 0 ? Math.round((used / limit) * 100) : null;

  return (
    <section>
      <h3>{t('title_seg_memory')}</h3>
      <table className="luci-table luci-status-table">
        <tbody>
          <tr>
            <td>{t('luci_used')}</td>
            <td>
              {isLoading ? (
                '—'
              ) : percent === null ? (
                prettyBytes(used)
              ) : (
                <>
                  {t('luci_memory_limit', {
                    used: prettyBytes(used),
                    limit: prettyBytes(limit),
                    percent,
                  })}
                  <div className="luci-meter">
                    <div style={{ width: Math.min(100, percent) + '%' }} />
                  </div>
                </>
              )}
              {sample && <> · {formatClockTime(sample.time)}</>}
            </td>
          </tr>
          <tr>
            <td>
              {t('memory_peak')} ({t('secs', { n: CHART_WINDOW })})
            </td>
            <td>{isLoading ? '—' : prettyBytes(peak)}</td>
          </tr>
        </tbody>
      </table>
      {!isLoading && (
        <div className="yacd-memory-plot">
          <MemoryChart stream={stream} peak={peak} styleIndex={styleIndex} onHover={setSample} />
        </div>
      )}
    </section>
  );
}

export default function LuciOverview({ apiConfig, styleIndex }: Props) {
  const { t } = useTranslation();
  const { stream, latest } = useTrafficStream(apiConfig);
  const summary = useConnectionSummary(apiConfig);
  const count = useRulesCount(apiConfig);
  const core = useVersionNoSuspense(apiConfig);
  const { isDark } = useChartTheme();
  const colors = luciChartColors(styleIndex, isDark);
  const [hovered, setHovered] = useState<TrafficHoverSample | null>(null);
  const [live, setLive] = useState(true);
  const chart = useRef<TrafficChartHandle>(null);
  const [bounds, setBounds] = useState<[number, number] | null>(null);
  const samples = bounds
    ? stream.samples.filter((s) => s.time >= bounds[0] && s.time <= bounds[1])
    : stream.samples.slice(-CHART_WINDOW);
  const current = hovered ?? (live ? latest : samples.at(-1));
  return (
    <div className="luci-overview">
      <h2>{t('Overview')}</h2>
      <section>
        <h3>{t('luci_system')}</h3>
        <table className="luci-table luci-status-table">
          <tbody>
            <tr>
              <td>{t('luci_core')}</td>
              <td>{core?.version || '—'}</td>
            </tr>
            <tr>
              <td>{t('Active Connections')}</td>
              <td>
                {summary.isLoading ? (
                  '—'
                ) : (
                  <Link to="/connections">
                    {formatCount(summary.connNumber)} ({formatCount(summary.tcpNumber)} TCP,{' '}
                    {formatCount(summary.udpNumber)} UDP)
                  </Link>
                )}
              </td>
            </tr>
            <tr>
              <td>{t('Rules')}</td>
              <td>{count === undefined ? '—' : <Link to="/rules">{formatCount(count)}</Link>}</td>
            </tr>
          </tbody>
        </table>
      </section>
      <LuciMemory apiConfig={apiConfig} styleIndex={styleIndex} />
      <section>
        <div className="luci-traffic-title">
          <h3>{t('realtime_traffic')}</h3>
          {hovered && <time>{formatClockTime(hovered.time)}</time>}
          {!live && (
            <button
              type="button"
              className="luci-btn"
              onClick={() => chart.current?.scrollToLive()}
            >
              {t('back_to_live')}
            </button>
          )}
        </div>
        <div className="yacd-traffic-plot">
          <TrafficChart
            stream={stream}
            styleIndex={styleIndex}
            onHover={setHovered}
            onFollowChange={setLive}
            onBoundsChange={setBounds}
            ref={chart}
          />
        </div>
        <table className="luci-table luci-bandwidth">
          <tbody>
            {(['down', 'up'] as const).map((direction) => {
              const total = direction === 'down' ? summary.dlTotal : summary.upTotal;
              const rates = samples.map((sample) => sample[direction]);
              const average = rates.length
                ? rates.reduce((sum, n) => sum + n, 0) / rates.length
                : null;
              return (
                <tr key={direction}>
                  <th scope="row">
                    <strong style={{ borderBottomColor: colors[direction] }}>
                      {t(direction === 'down' ? 'luci_inbound' : 'luci_outbound')}
                    </strong>
                  </th>
                  <td>{current ? formatTrafficRate(current[direction]) : '—'}</td>
                  <th>{t('luci_average')}</th>
                  <td>{average === null ? '—' : formatTrafficRate(average)}</td>
                  <th>{t('luci_peak')}</th>
                  <td>{rates.length ? formatTrafficRate(Math.max(...rates)) : '—'}</td>
                  <th>{t('luci_total')}</th>
                  <td>{summary.isLoading ? '—' : prettyBytes(total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
