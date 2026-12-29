import { useAtomValue } from 'jotai';
import { useId } from 'react';

import { chartStyles, graphiteChartStyles, luciChartColors, macChartColors } from '~/misc/chart';
import { useChartTheme } from '~/modules/home/hooks';
import { resolvedSkinAtom } from '~/store/app';

const GRAPHITE_LINE = 'M0 26 Q6 27 11 15 T22 14 T32 20 T43 19 T54 11 T70 18';
const DOWN_LINE = 'M 0 11 C 10 12, 16 4, 24 8 S 38 14, 46 9 S 58 6, 70 10';
const DOWN_AREA = `${DOWN_LINE} L 70 30 L 0 30 Z`;
const UP_LINE = 'M 0 24 C 10 21, 16 17, 24 20 S 38 11, 46 16 S 58 24, 70 19';
const UP_AREA = `${UP_LINE} L 70 30 L 0 30 Z`;

function LuciChartSample({ id }: { id: number }) {
  const { isDark } = useChartTheme();
  const colors = luciChartColors(id, isDark);
  return (
    <div style={{ width: 80, height: 40, padding: 5 }}>
      <svg width="70" height="30" viewBox="0 0 70 30" aria-hidden="true">
        <path
          d="M0 10L10 15L19 5L27 12L37 10L44 14L56 2L70 13V31H0Z"
          fill={colors.down}
          fillOpacity={0.4}
          stroke={colors.down}
        />
        <path
          d="M0 24L13 19L28 21L39 16L57 23L70 20V31H0Z"
          fill={colors.up}
          fillOpacity={0.4}
          stroke={colors.up}
        />
      </svg>
    </div>
  );
}

export default function TrafficChartSample({ id }: { id: number }) {
  const skin = useAtomValue(resolvedSkinAtom);
  if (skin === 'graphite-lavender') {
    const { width, fill, dash } = graphiteChartStyles[id] ?? graphiteChartStyles[0];
    return (
      <svg width="80" height="40" viewBox="-5 0 80 40" className="text-primary" aria-hidden>
        <path d={`${GRAPHITE_LINE} V34 H0 Z`} fill="currentColor" fillOpacity={fill} />
        <path
          d={GRAPHITE_LINE}
          fill="none"
          stroke="currentColor"
          strokeWidth={width}
          strokeDasharray={dash.join(' ') || undefined}
        />
      </svg>
    );
  }
  if (skin === 'openwrt') return <LuciChartSample id={id} />;
  if (skin === 'mac') return <MacChartSample id={id} />;
  const style = chartStyles[id] || chartStyles[0];
  return <CurvedChartSample down={style.down.borderColor} up={style.up.borderColor} />;
}

function MacChartSample({ id }: { id: number }) {
  const { isDark } = useChartTheme();
  return <CurvedChartSample {...macChartColors(id, isDark)} />;
}

function CurvedChartSample({ down, up }: { down: string; up: string }) {
  const uid = useId();
  const downGradId = `${uid}-down`;
  const upGradId = `${uid}-up`;

  return (
    <div style={{ width: 80, height: 40, padding: 5 }}>
      <svg
        width="70"
        height="30"
        viewBox="0 0 70 30"
        style={{ display: 'block', overflow: 'visible' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={downGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={down} stopOpacity={0.34} />
            <stop offset="100%" stopColor={down} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id={upGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={up} stopOpacity={0.3} />
            <stop offset="100%" stopColor={up} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <path d={DOWN_AREA} fill={`url(#${downGradId})`} />
        <path d={DOWN_LINE} fill="none" stroke={down} strokeWidth={1.75} strokeLinecap="round" />
        <path d={UP_AREA} fill={`url(#${upGradId})`} />
        <path d={UP_LINE} fill="none" stroke={up} strokeWidth={1.75} strokeLinecap="round" />
      </svg>
    </div>
  );
}
