export const formatCompactNumber = (value: number): string =>
  new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: value < 100 ? 1 : 0,
  }).format(value);

export const formatPercent = (value: number): string =>
  `${value.toFixed(value >= 10 ? 0 : 1)}%`;

export const formatThroughput = (value: number): string =>
  `${value.toFixed(1)} GB/s`;

export const formatTimestamp = (value: number): string =>
  new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(value);

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);
