export const chartStyles = [
  {
    down: {
      backgroundColor: 'rgba(81, 168, 221, 0.5)',
      borderColor: 'rgb(81, 168, 221)',
    },
    up: {
      backgroundColor: 'rgba(219, 77, 109, 0.5)',
      borderColor: 'rgb(219, 77, 109)',
    },
    inuse: {
      backgroundColor: 'rgba(81, 168, 221, 0.5)',
      borderColor: 'rgb(81, 168, 221)',
    },
  },
  {
    up: {
      backgroundColor: 'rgba(245,78,162,0.6)',
      borderColor: 'rgba(245,78,162,1)',
    },
    down: {
      backgroundColor: 'rgba(123,59,140,0.6)',
      borderColor: 'rgba(66,33,142,1)',
    },
    inuse: {
      backgroundColor: 'rgba(123,59,140,0.6)',
      borderColor: 'rgba(66,33,142,1)',
    },
  },
  {
    up: {
      backgroundColor: 'rgba(94, 175, 223, 0.3)',
      borderColor: 'rgb(94, 175, 223)',
    },
    down: {
      backgroundColor: 'rgba(139, 227, 195, 0.3)',
      borderColor: 'rgb(139, 227, 195)',
    },
    inuse: {
      backgroundColor: 'rgba(139, 227, 195, 0.3)',
      borderColor: 'rgb(139, 227, 195)',
    },
  },
  {
    up: {
      backgroundColor: 'rgba(242, 174, 62, 0.3)',
      borderColor: 'rgb(242, 174, 62)',
    },
    down: {
      backgroundColor: 'rgba(69, 154, 248, 0.3)',
      borderColor: 'rgb(69, 154, 248)',
    },
    inuse: {
      backgroundColor: 'rgba(69, 154, 248, 0.3)',
      borderColor: 'rgb(69, 154, 248)',
    },
  },
];

// Graphite separates directions into panes. Preserve the chart style selector
// by varying the stroke and fill instead of assigning hues to directions.
export const graphiteChartStyles = [
  { width: 2, fill: 0, dash: [2, 3] },
  { width: 1.6, fill: 0, dash: [] },
  { width: 1.7, fill: 0.13, dash: [] },
  { width: 1.5, fill: 0.35, dash: [] },
];

// The router's bandwidth plot uses blue for inbound and green for outbound.
// Use lighter versions over a dark canvas. User-selected palettes still win.
export function luciChartColors(index: number, dark: boolean) {
  const style = chartStyles[index];
  if (!index || !style) {
    return dark
      ? { down: '#8080ff', up: '#4cae4c', inuse: '#4da1c0' }
      : { down: '#0000ff', up: '#008000', inuse: '#1564c0' };
  }
  return { down: style.down.borderColor, up: style.up.borderColor, inuse: style.inuse.borderColor };
}

// Keep each preset's hue pairing legible on both light and dark macOS surfaces.
const macPalettes = [
  { light: ['#1376ff', '#9d4bfa'], dark: ['#439dff', '#bf85ff'] },
  { light: ['#6540c7', '#e63582'], dark: ['#9983ff', '#ff6da5'] },
  { light: ['#00a282', '#288acc'], dark: ['#52d7b6', '#63b9ff'] },
  { light: ['#1686ed', '#e28c0a'], dark: ['#56adff', '#ffb840'] },
];

export function macChartColors(index: number, dark: boolean) {
  const palette = macPalettes[index] ?? macPalettes[0];
  const [down, up] = dark ? palette.dark : palette.light;
  return { down, up, inuse: down };
}
