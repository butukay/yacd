import { ArrowDown, ArrowLeftRight, ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { SkeletonText } from '~/components/shared/Skeleton';
import { chartStyles } from '~/misc/chart';
import { useConnectionSummary } from '~/modules/home/hooks';
import { formatCount, splitBytes } from '~/modules/home/utils';
import { ClashAPIConfig } from '~/types';

type Props = {
  apiConfig: ClashAPIConfig;
  selectedChartStyleIndex: number;
};

const statIcons = { download: ArrowDown, upload: ArrowUp, connections: ArrowLeftRight };

type StatCardProps = {
  label: string;
  value: string;
  unit: string;
  meta: ReactNode;
  kind: keyof typeof statIcons;
  dotColor: string;
  isLoading: boolean;
};

function StatCard({ kind, label, value, unit, meta, dotColor, isLoading }: StatCardProps) {
  const Icon = statIcons[kind];
  return (
    <section
      data-stat={kind}
      className="yacd-card yacd-stat-card flex min-w-0 flex-col rounded-card border border-separator bg-card p-5 shadow-card"
    >
      <span className="yacd-stat-label text-[0.8125rem] font-medium text-muted-foreground">
        <Icon
          className="yacd-stat-icon hidden"
          style={{ color: kind === 'connections' ? undefined : dotColor }}
          size={19}
          strokeWidth={2.5}
          aria-hidden
        />
        {label}
      </span>
      <div className="yacd-kpi mt-2.5 flex items-baseline gap-1.5 text-4xl leading-[1.1] font-extrabold tracking-[-0.02em] tabular-nums text-foreground-strong">
        {isLoading ? (
          <SkeletonText width={112} className="my-[0.1em]" />
        ) : (
          <>
            <span>{value}</span>
            <em className="text-sm font-semibold not-italic text-muted-foreground">{unit}</em>
          </>
        )}
      </div>
      <div className="yacd-stat-meta mt-3.5 flex items-center gap-2 text-[0.8125rem] tabular-nums text-muted-foreground">
        <span
          className="inline-block size-2 shrink-0 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
        <span>{meta}</span>
      </div>
    </section>
  );
}

export default function StatCards({ apiConfig, selectedChartStyleIndex }: Props) {
  const { t } = useTranslation();
  const { isLoading, upTotal, dlTotal, connNumber, tcpNumber, udpNumber } =
    useConnectionSummary(apiConfig);
  const style = chartStyles[selectedChartStyleIndex] || chartStyles[0];

  const dl = splitBytes(dlTotal);
  const up = splitBytes(upTotal);

  return (
    <>
      <StatCard
        kind="download"
        label={t('Download Total')}
        value={dl.value}
        unit={dl.unit}
        meta={t('since_core_start')}
        dotColor={style.down.borderColor}
        isLoading={isLoading}
      />
      <StatCard
        kind="upload"
        label={t('Upload Total')}
        value={up.value}
        unit={up.unit}
        meta={t('since_core_start')}
        dotColor={style.up.borderColor}
        isLoading={isLoading}
      />
      <StatCard
        kind="connections"
        label={t('Active Connections')}
        value={formatCount(connNumber)}
        unit={t('conn_unit')}
        meta={
          !isLoading && (
            <>
              <span className="yacd-tcp">TCP {formatCount(tcpNumber)}</span>
              <span> · </span>
              <span className="yacd-udp">UDP {formatCount(udpNumber)}</span>
            </>
          )
        }
        dotColor="#22c55e"
        isLoading={isLoading}
      />
    </>
  );
}
