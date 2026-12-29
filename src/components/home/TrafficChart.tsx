import {
  ColorType,
  createChart,
  CrosshairMode,
  type IChartApi,
  LineStyle,
  type MouseEventParams,
  type PriceFormatCustom,
  type IRange,
  PriceScaleMode,
  type Time,
  type UTCTimestamp,
} from 'lightweight-charts';
import * as React from 'react';

import type { TrafficStream } from '~/api/traffic';
import { addCurvedAreaSeries, type CurvedAreaSeriesApi } from '~/modules/home/curved-area-series';
import { CHART_WINDOW, useChartTheme, type ChartTheme } from '~/modules/home/hooks';
import { seriesStyle } from '~/modules/home/seriesStyle';
import {
  createSmoothScroller,
  SMOOTH_OVERSCAN,
  type SmoothScroller,
} from '~/modules/home/smooth-scroll';
import {
  buildPaddedSeries,
  bytesToLogScale,
  formatClockTime,
  formatTrafficRate,
  logScaleToBytes,
  smoothTrafficPeak,
  toReadableAxisColor,
  TRAFFIC_MIN_MAX_LOG,
  withAlpha,
} from '~/modules/home/utils';

const { useEffect, useImperativeHandle, useRef } = React;

export type TrafficHoverSample = {
  time: number;
  down: number;
  up: number;
};

export type TrafficChartHandle = {
  scrollToLive: () => void;
};

type Props = {
  stream: TrafficStream;
  styleIndex: number;
  onHover: (sample: TrafficHoverSample | null) => void;
  onBoundsChange?: (bounds: [number, number]) => void;
  onFollowChange: (isFollowing: boolean) => void;
  ref?: React.Ref<TrafficChartHandle>;
};

const COMPACT_MARGIN = 60;
// Reserve room for fractional rates so switching units cannot shift the plot.
export const LINEAR_AXIS_WIDTH = 80;
const LOG_AXIS_WIDTH = 64;

function readNumericValue(
  seriesData: MouseEventParams<Time>['seriesData'],
  series: CurvedAreaSeriesApi,
): number | null {
  const item = seriesData.get(series);
  if (!item || !('value' in item) || typeof item.value !== 'number') return null;
  return item.value;
}

const autoscaleInfoProvider = (
  original: () => { priceRange: { minValue: number; maxValue: number } | null } | null,
) => {
  const res = original();
  const max = res?.priceRange?.maxValue ?? 0;
  return {
    priceRange: {
      minValue: 0,
      maxValue: Math.max(max, TRAFFIC_MIN_MAX_LOG),
    },
  };
};

function axisStyle(theme: ChartTheme, color: string) {
  return {
    borderColor: theme.graphite?.divider ?? withAlpha(color, 0.3),
    textColor:
      theme.graphite || theme.luci || theme.mac
        ? theme.textColor
        : toReadableAxisColor(color, theme.isDark),
  };
}

const trafficPriceFormat = {
  type: 'custom' as const,
  minMove: 1,
  formatter: (v: number) => formatTrafficRate(logScaleToBytes(v)),
};

// Keep tick labels out of the label band above each independent linear plot.
function trafficScale(linear: boolean, split: boolean, windowPeak: () => number) {
  if (!linear) return { priceFormat: trafficPriceFormat, autoscaleInfoProvider };

  let maximum = 1000;
  const priceFormat: PriceFormatCustom = {
    type: 'custom',
    minMove: 1,
    formatter: formatTrafficRate,
    tickmarksFormatter: (ticks) =>
      ticks.map((tick) => (!split || tick <= maximum ? formatTrafficRate(tick) : '')),
  };
  return {
    priceFormat,
    autoscaleInfoProvider(original: Parameters<typeof autoscaleInfoProvider>[0]) {
      // While browsing older history the chart may still hold bars that
      // have already fallen out of the stream's rolling buffer.
      maximum = Math.max(windowPeak(), original()?.priceRange?.maxValue ?? 0);
      return { priceRange: { minValue: 0, maxValue: maximum } };
    },
  };
}

export default function TrafficChart({
  stream,
  styleIndex,
  onHover,
  onFollowChange,
  onBoundsChange,
  ref,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const downSeriesRef = useRef<CurvedAreaSeriesApi | null>(null);
  const upSeriesRef = useRef<CurvedAreaSeriesApi | null>(null);
  const scrollerRef = useRef<SmoothScroller | null>(null);

  const theme = useChartTheme();
  const style = React.useMemo(
    () => ({
      down: seriesStyle(theme, styleIndex, 'down'),
      up: seriesStyle(theme, styleIndex, 'up'),
    }),
    [theme, styleIndex],
  );

  const themeRef = useRef(theme);
  themeRef.current = theme;
  const styleRef = useRef(style);
  styleRef.current = style;
  const onHoverRef = useRef(onHover);
  onHoverRef.current = onHover;
  const onFollowChangeRef = useRef(onFollowChange);
  onFollowChangeRef.current = onFollowChange;

  useImperativeHandle(
    ref,
    () => ({
      scrollToLive() {
        scrollerRef.current?.resetToLive();
      },
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initialTheme = themeRef.current;
    const initialStyle = styleRef.current;
    // Both Graphite panes share a single timeline and crosshair. Each has
    // enough vertical headroom for its own label and live readout.
    const split = !!initialTheme.graphite;
    const linear = split || initialTheme.luci || initialTheme.mac;
    const axisWidth = linear ? LINEAR_AXIS_WIDTH : LOG_AXIS_WIDTH;
    const toCoordinate = linear ? (value: number) => value : bytesToLogScale;
    const fromCoordinate = linear ? (value: number) => value : logScaleToBytes;
    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: initialTheme.textColor,
        fontFamily: initialTheme.fontFamily,
        fontSize: initialTheme.mac ? 12 : 11,
        attributionLogo: false,
        panes: { enableResize: false, separatorColor: 'transparent' },
      },
      // 双独立对数 Y 轴刻度落点不同，关闭单侧对齐的水平网格线，靠双侧带色标尺读数
      grid: {
        vertLines: { visible: false },
        horzLines: {
          visible: initialTheme.luci || initialTheme.mac,
          color: initialTheme.gridColor,
          style: initialTheme.mac ? LineStyle.LargeDashed : LineStyle.Solid,
        },
      },
      leftPriceScale: {
        visible: true,
        mode: PriceScaleMode.Normal,
        borderVisible: !linear,
        ...axisStyle(initialTheme, initialStyle.down.lineColor),
        ticksVisible: !linear,
        entireTextOnly: true,
        tickMarkDensity: split ? 3.3 : 2.6,
        scaleMargins: initialTheme.mac
          ? { top: 0.12, bottom: 0.045 }
          : { top: split ? 0.37 : 0.08, bottom: split ? 0.08 : 0.04 },
        minimumWidth: axisWidth,
      },
      rightPriceScale: {
        visible: !linear,
        mode: PriceScaleMode.Normal,
        borderVisible: true,
        ...axisStyle(initialTheme, initialStyle.up.lineColor),
        ticksVisible: !linear,
        entireTextOnly: true,
        tickMarkDensity: 2.6,
        scaleMargins: { top: 0.08, bottom: 0.04 },
        minimumWidth: axisWidth,
      },
      timeScale: {
        visible: true,
        borderVisible: false,
        timeVisible: true,
        secondsVisible: true,
        allowBoldLabels: false,
        shiftVisibleRangeOnNewBar: false,
        fixLeftEdge: true,
        // The smooth scroller handles the right edge while browsing history.
        fixRightEdge: false,
        lockVisibleTimeRangeOnResize: true,
        rightOffset: 0,
        // Graphite and Mac render their own time labels over the interactive scale.
        tickMarkFormatter: (time: Time) =>
          !split && !initialTheme.mac && typeof time === 'number' ? formatClockTime(time) : '',
      },
      localization: {
        timeFormatter: (time: Time) => (typeof time === 'number' ? formatClockTime(time) : ''),
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          visible: true,
          color: initialTheme.crosshairColor,
          width: 1,
          style: LineStyle.Dashed,
          labelVisible: !split && !initialTheme.mac,
          labelBackgroundColor: initialTheme.labelBgColor,
        },
        horzLine: { visible: false, labelVisible: false },
      },
      handleScroll: {
        mouseWheel: false,
        pressedMouseMove: true,
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
      handleScale: {
        mouseWheel: false,
        pinch: true,
        axisPressedMouseMove: { time: true, price: false },
        axisDoubleClickReset: { time: true, price: false },
      },
    });

    const scaleFor = (direction: 'down' | 'up') =>
      trafficScale(linear, split, () => {
        const scale = chart.timeScale();
        const range = scale.getVisibleLogicalRange();
        if (!range) return 1000;
        // The last sample is at the bar center, half a bar from the right edge.
        const rightEdge = stream.samples.length - 0.5 + scale.scrollPosition();
        return smoothTrafficPeak(
          stream.samples,
          rightEdge,
          range.to - range.from + 1,
          split ? direction : undefined,
        );
      });

    const downSeries = addCurvedAreaSeries(chart, {
      priceScaleId: 'left',
      ...initialStyle.down,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: true,
      crosshairMarkerRadius: 4,
      crosshairMarkerBorderWidth: 2,
      crosshairMarkerBorderColor: initialTheme.cardBgColor,
      ...scaleFor('down'),
    });

    const upSeries = addCurvedAreaSeries(
      chart,
      {
        priceScaleId: linear ? 'left' : 'right',
        ...initialStyle.up,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 4,
        crosshairMarkerBorderWidth: 2,
        crosshairMarkerBorderColor: initialTheme.cardBgColor,
        ...scaleFor('up'),
      },
      split ? 1 : 0,
    );

    if (split) {
      // The first pane is twice as tall as additional panes by default.
      const [download, upload] = chart.panes();
      upload.setStretchFactor(download.getStretchFactor());
    }
    const scroller = createSmoothScroller(chart, container, {
      windowBars: CHART_WINDOW,
      fallbackWidth: () => container.clientWidth - axisWidth * (linear ? 1 : 2),
      interactive: true,
      onFollowChange: (following) => onFollowChangeRef.current(following),
    });

    chartRef.current = chart;
    downSeriesRef.current = downSeries;
    upSeriesRef.current = upSeries;
    scrollerRef.current = scroller;

    let lastPlottedTime = 0;
    let plottedCount = 0;

    const loadAllSamples = () => {
      const targetLen = CHART_WINDOW + SMOOTH_OVERSCAN;
      const downData = buildPaddedSeries(stream.samples, targetLen, (s) => toCoordinate(s.down));
      const upData = buildPaddedSeries(stream.samples, targetLen, (s) => toCoordinate(s.up));
      downSeries.setData(downData);
      upSeries.setData(upData);
      plottedCount = downData.length;
      lastPlottedTime =
        stream.samples.length > 0 ? stream.samples[stream.samples.length - 1].time : 0;

      if (plottedCount > 0) {
        scroller.sync(plottedCount - 1);
      }
    };

    loadAllSamples();

    const updateTimeBounds = (range: IRange<Time> | null) => {
      if (range && typeof range.from === 'number' && typeof range.to === 'number') {
        onBoundsChange?.([range.from, range.to]);
      }
    };
    if (onBoundsChange) {
      chart.timeScale().subscribeVisibleTimeRangeChange(updateTimeBounds);
      updateTimeBounds(chart.timeScale().getVisibleRange());
    }

    let lastHoverTime: number | null = null;
    const handleCrosshair = (param: MouseEventParams<Time>) => {
      if (
        !param.point ||
        param.point.x < 0 ||
        param.point.y < 0 ||
        typeof param.time !== 'number'
      ) {
        if (lastHoverTime !== null) {
          lastHoverTime = null;
          onHoverRef.current(null);
        }
        return;
      }

      const downValue = readNumericValue(param.seriesData, downSeries);
      const upValue = readNumericValue(param.seriesData, upSeries);
      if (downValue === null && upValue === null) {
        if (lastHoverTime !== null) {
          lastHoverTime = null;
          onHoverRef.current(null);
        }
        return;
      }
      // downSeries/upSeries 顺序 update 期间可能出现单侧暂缺的中间回调，跳过以避免悬停读数闪回
      if (downValue === null || upValue === null) return;

      if (lastHoverTime !== param.time) {
        lastHoverTime = param.time;
        onHoverRef.current({
          time: param.time,
          down: fromCoordinate(downValue),
          up: fromCoordinate(upValue),
        });
      }
    };
    chart.subscribeCrosshairMove(handleCrosshair);

    const unsubscribe = stream.subscribe((sample) => {
      if (sample.time <= lastPlottedTime) return;
      if (lastPlottedTime === 0) {
        loadAllSamples();
        return;
      }

      const t = sample.time as UTCTimestamp;
      downSeries.update({ time: t, value: toCoordinate(sample.down) });
      upSeries.update({ time: t, value: toCoordinate(sample.up) });
      lastPlottedTime = sample.time;
      plottedCount += 1;
      scroller.onBarAppended(plottedCount - 1);

      // 长时间停留时定期裁掉超出缓冲上限的旧点，仅在跟随实时时执行以免打断历史浏览
      if (scroller.isFollowing() && plottedCount > stream.size + COMPACT_MARGIN) {
        loadAllSamples();
      }
    });

    return () => {
      unsubscribe();
      if (onBoundsChange) chart.timeScale().unsubscribeVisibleTimeRangeChange(updateTimeBounds);
      scroller.destroy();
      chart.unsubscribeCrosshairMove(handleCrosshair);
      chart.remove();
      chartRef.current = null;
      downSeriesRef.current = null;
      upSeriesRef.current = null;
      scrollerRef.current = null;
      onHoverRef.current(null);
    };
  }, [stream, onBoundsChange]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    chart.applyOptions({
      layout: {
        textColor: theme.textColor,
        fontFamily: theme.fontFamily,
      },
      grid: { horzLines: { color: theme.gridColor } },
      leftPriceScale: axisStyle(theme, style.down.lineColor),
      rightPriceScale: axisStyle(theme, style.up.lineColor),
      crosshair: {
        vertLine: {
          color: theme.crosshairColor,
          labelBackgroundColor: theme.labelBgColor,
        },
      },
    });

    downSeriesRef.current?.applyOptions({
      ...style.down,
      crosshairMarkerBorderColor: theme.cardBgColor,
    });
    upSeriesRef.current?.applyOptions({
      ...style.up,
      crosshairMarkerBorderColor: theme.cardBgColor,
    });
  }, [theme, style]);

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
}
