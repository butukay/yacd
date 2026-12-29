import { ArrowDown, ArrowUp, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { HeaderTitle, PageHeader } from '~/components/shared/PageHeader';
import { Skeleton } from '~/components/shared/Skeleton';
import prettyBytes from '~/misc/pretty-bytes';
import {
  CHART_WINDOW,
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

function Memory({ apiConfig, styleIndex }: Props) {
  const { t } = useTranslation();
  const { stream, latest, peak, isLoading } = useMemoryStream(apiConfig);
  const [sample, setSample] = useState<MemoryHoverSample | null>(null);

  return (
    <section>
      <div className="gl-section-heading">
        <h2>{t('title_seg_memory')}</h2>
        <span>{sample ? formatClockTime(sample.time) : t('current_process_memory')}</span>
      </div>
      <div className="gl-overview-box gl-mem">
        <div>
          <strong>{isLoading ? '—' : prettyBytes(sample?.inuse ?? latest)}</strong>
          <span>
            {t('memory_peak')} <b>{isLoading ? '—' : prettyBytes(peak)}</b>
          </span>
        </div>
        <div className="gl-mem-plot">
          {isLoading ? (
            <Skeleton height="100%" />
          ) : (
            <MemoryChart stream={stream} peak={peak} styleIndex={styleIndex} onHover={setSample} />
          )}
        </div>
      </div>
    </section>
  );
}

export default function GraphiteOverview({ apiConfig, styleIndex }: Props) {
  const { t } = useTranslation();
  const { stream, latest, isLoading } = useTrafficStream(apiConfig);
  const summary = useConnectionSummary(apiConfig);
  const ruleCount = useRulesCount(apiConfig);
  const [hovered, setHovered] = useState<TrafficHoverSample | null>(null);
  const [bounds, setBounds] = useState<[number, number] | null>(null);
  const [live, setLive] = useState(true);
  const chart = useRef<TrafficChartHandle>(null);
  const sample = hovered ?? latest;
  // The axis is draggable and zoomable. Round out single-tick differences
  // caused by smooth scrolling while the display tracks a full minute.
  const span = bounds ? bounds[1] - bounds[0] : CHART_WINDOW;
  const seconds = Math.abs(span - CHART_WINDOW) <= 1 ? CHART_WINDOW : span;
  return (
    <>
      <PageHeader className="gl-overview-header">
        <HeaderTitle>{t('Overview')}</HeaderTitle>
      </PageHeader>
      <div className="gl-overview">
        <section className="gl-network">
          <div className="gl-section-heading">
            <h2>{t('network_activity')}</h2>
            <div>
              {hovered ? formatClockTime(hovered.time) : live && t('live_window', { seconds })}
              {!live && (
                <button type="button" onClick={() => chart.current?.scrollToLive()}>
                  {t('back_to_live')}
                </button>
              )}
            </div>
          </div>
          <div className="gl-overview-box gl-traffic">
            <div className="gl-traffic-plot">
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
              {bounds && (
                <div className="gl-time-bounds">
                  <span>{formatClockTime(bounds[0])}</span>
                  <span>{formatClockTime(bounds[1])}</span>
                </div>
              )}
            </div>
            {(['down', 'up'] as const).map((direction) => {
              const down = direction === 'down';
              const Icon = down ? ArrowDown : ArrowUp;
              return (
                <div className="gl-rate" key={direction} data-flow={direction}>
                  <h3>
                    <Icon size={16} aria-hidden />
                    {t(down ? 'Download' : 'Upload')}
                  </h3>
                  <span>
                    {!summary.isLoading &&
                      t('traffic_total', {
                        amount: prettyBytes(down ? summary.dlTotal : summary.upTotal),
                      })}
                  </span>
                  <strong>{sample ? formatTrafficRate(sample[direction]) : '—'}</strong>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="gl-section-heading">
            <h2>{t('system_summary')}</h2>
          </div>
          <div className="gl-overview-box gl-summary">
            <Link to="/connections">
              <span>{t('Active Connections')}</span>
              <small>
                {!summary.isLoading && (
                  <>
                    TCP {formatCount(summary.tcpNumber)} · UDP {formatCount(summary.udpNumber)}
                  </>
                )}
              </small>
              <b>{summary.isLoading ? '—' : formatCount(summary.connNumber)}</b>
              <ChevronRight size={15} aria-hidden />
            </Link>
            <Link to="/rules">
              <span>{t('Rules')}</span>
              <b>{ruleCount == null ? '—' : formatCount(ruleCount)}</b>
              <ChevronRight size={15} aria-hidden />
            </Link>
          </div>
        </section>
        <Memory apiConfig={apiConfig} styleIndex={styleIndex} />
      </div>
    </>
  );
}
