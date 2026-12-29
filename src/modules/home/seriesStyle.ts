import { chartStyles, graphiteChartStyles, luciChartColors, macChartColors } from '~/misc/chart';

import type { ChartTheme } from './hooks';
import { withAlpha } from './utils';

export function seriesStyle(theme: ChartTheme, index: number, kind: 'up' | 'down' | 'inuse') {
  if (theme.mac) {
    const lineColor = macChartColors(index, theme.isDark)[kind];
    return {
      lineColor,
      topColor: withAlpha(lineColor, kind === 'inuse' ? 0.39 : 0.31),
      bottomColor: withAlpha(lineColor, kind === 'inuse' ? 0.06 : 0.02),
      lineWidth: kind === 'inuse' ? 1.25 : 1.8,
      lineDash: [],
    };
  }
  if (theme.luci) {
    const lineColor = luciChartColors(index, theme.isDark)[kind];
    const fill = withAlpha(lineColor, 0.4);
    return {
      lineColor,
      topColor: fill,
      bottomColor: fill,
      lineWidth: 1,
      lineDash: [],
      straight: true,
    };
  }
  if (theme.graphite) {
    const { width, fill, dash } = graphiteChartStyles[index] ?? graphiteChartStyles[0];
    const color = theme.graphite.accent;
    return {
      lineColor: color,
      topColor: withAlpha(color, fill),
      bottomColor: withAlpha(color, 0),
      lineWidth: width,
      lineDash: dash,
    };
  }
  const color = (chartStyles[index] ?? chartStyles[0])[kind].borderColor;
  return {
    lineColor: color,
    topColor: withAlpha(color, { up: 0.24, down: 0.28, inuse: 0.3 }[kind]),
    bottomColor: withAlpha(color, kind === 'up' ? 0.01 : 0.02),
    lineWidth: 2,
    lineDash: [],
  };
}
