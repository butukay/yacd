import { ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Skeleton } from '~/components/shared/Skeleton';
import { macChartColors } from '~/misc/chart';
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
import TrafficChart, {
  LINEAR_AXIS_WIDTH,
  type TrafficChartHandle,
  type TrafficHoverSample,
} from './TrafficChart';

type Props = { apiConfig: ClashAPIConfig; styleIndex: number };

function Memory({ apiConfig, styleIndex }: Props) {
  const { t } = useTranslation();
  const { stream, latest, peak, isLoading } = useMemoryStream(apiConfig);
  const [sample, setSample] = useState<MemoryHoverSample | null>(null);

  return (
    <section className="mac-memory">
      <header>
        <h2>{t('title_seg_memory')}</h2>
        {sample && <time>{formatClockTime(sample.time)}</time>}
      </header>
      <strong title={isLoading ? undefined : `${t('memory_peak')} · ${prettyBytes(peak)}`}>
        {isLoading ? '—' : prettyBytes(sample?.inuse ?? latest)}
      </strong>
      <div className="yacd-memory-plot">
        {isLoading ? (
          <Skeleton height="100%" />
        ) : (
          <MemoryChart stream={stream} styleIndex={styleIndex} onHover={setSample} />
        )}
      </div>
    </section>
  );
}

// Keep the first and last labels readable while panning through history.
// The scale underneath still handles dragging and zooming.
function TimeLabels({ bounds: [from, to] }: { bounds: [number, number] }) {
  const span = to - from;
  const intervals = span >= 6 ? 6 : span >= 3 ? 3 : 1;
  return (
    <div
      className="mac-time-labels"
      data-intervals={intervals}
      style={{ left: LINEAR_AXIS_WIDTH }}
      aria-hidden
    >
      {Array.from({ length: intervals + 1 }, (_, index) => (
        <span key={index}>
          <time>{formatClockTime(from + Math.round((index * span) / intervals))}</time>
        </span>
      ))}
    </div>
  );
}

export default function MacOverview({ apiConfig, styleIndex }: Props) {
  const { t } = useTranslation();
  const { stream, latest, isLoading } = useTrafficStream(apiConfig);
  const summary = useConnectionSummary(apiConfig);
  const ruleCount = useRulesCount(apiConfig);
  const { isDark } = useChartTheme();
  const colors = macChartColors(styleIndex, isDark);
  const [hovered, setHovered] = useState<TrafficHoverSample | null>(null);
  const [bounds, setBounds] = useState<[number, number] | null>(null);
  const [live, setLive] = useState(true);
  const chart = useRef<TrafficChartHandle>(null);
  const sample =
    hovered ?? (live || !bounds ? latest : stream.samples.find((s) => s.time === bounds[1]));
  const span = bounds ? bounds[1] - bounds[0] : CHART_WINDOW;
  const seconds = Math.abs(span - CHART_WINDOW) <= 1 ? CHART_WINDOW : span;

  return (
    <div className="mac-overview">
      <section className="mac-traffic">
        <header>
          <h2>{t('mac_traffic')}</h2>
          <div>
            {sample && (hovered || !live) ? (
              <time>{formatClockTime(sample.time)}</time>
            ) : (
              live && t('last_n_seconds', { seconds })
            )}
            {!live && (
              <button type="button" onClick={() => chart.current?.scrollToLive()}>
                {t('back_to_live')}
              </button>
            )}
          </div>
        </header>
        <dl>
          {(['down', 'up'] as const).map((direction) => (
            <div key={direction}>
              <dt>
                <span style={{ backgroundColor: colors[direction] }} aria-hidden />
                {t(direction === 'down' ? 'Download' : 'Upload')}
              </dt>
              <dd>{sample ? formatTrafficRate(sample[direction]) : '—'}</dd>
            </div>
          ))}
          <div title={t('since_core_start')}>
            <dt>{t('mac_downloaded')}</dt>
            <dd>{summary.isLoading ? '—' : prettyBytes(summary.dlTotal)}</dd>
          </div>
          <div title={t('since_core_start')}>
            <dt>{t('mac_uploaded')}</dt>
            <dd>{summary.isLoading ? '—' : prettyBytes(summary.upTotal)}</dd>
          </div>
        </dl>
        <div className="yacd-traffic-plot">
          {isLoading ? (
            <Skeleton height="100%" />
          ) : (
            <TrafficChart
              ref={chart}
              stream={stream}
              styleIndex={styleIndex}
              onHover={setHovered}
              onFollowChange={setLive}
              onBoundsChange={setBounds}
            />
          )}
          {bounds && <TimeLabels bounds={bounds} />}
        </div>
      </section>
      <div className="mac-summary">
        <Memory apiConfig={apiConfig} styleIndex={styleIndex} />
        <section className="mac-activity">
          <h2>{t('mac_activity')}</h2>
          <Link to="/connections">
            <span>{t('Active Connections')}</span>
            {summary.isLoading ? '—' : formatCount(summary.connNumber)}
            <ChevronRight size={16} aria-hidden />
          </Link>
          <div>
            <span>TCP / UDP</span>
            {summary.isLoading
              ? '—'
              : `${formatCount(summary.tcpNumber)} / ${formatCount(summary.udpNumber)}`}
          </div>
          <Link to="/rules">
            <span>{t('Rules')}</span>
            {ruleCount == null ? '—' : formatCount(ruleCount)}
            <ChevronRight size={16} aria-hidden />
          </Link>
        </section>
      </div>
    </div>
  );
}
