/** Shared chart colours so every Recharts graph uses the console palette. */
export const C = {
  allow: '#3dbe8b',
  challenge: '#e0a43a',
  block: '#ef6461',
  limit: '#9d8cf0',
  accent: '#6d9ff5',
  grid: '#20262f',
  axis: '#7d8796',
  tooltipBg: '#151a21',
  tooltipBorder: '#2a313c',
};

export const tooltipStyle = { background: C.tooltipBg, border: `1px solid ${C.tooltipBorder}`, borderRadius: 6, fontSize: 12, boxShadow: '0 8px 24px -12px rgba(0,0,0,.6)' };
export const tooltipLabel = { color: '#a8b1bf', marginBottom: 4 };
export const axisTick = { fill: C.axis, fontSize: 10, fontFamily: 'var(--font-mono)' };
