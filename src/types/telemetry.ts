export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type ConnectionStatus = 'connecting' | 'live' | 'paused' | 'reconnecting' | 'error';
export type TimeRangeKey = '1m' | '5m' | '15m' | '1h';
export type ChartKind = 'line' | 'bar' | 'area';
export type MetricKey =
  | 'cpuUsage'
  | 'memoryUsage'
  | 'networkThroughput'
  | 'threatScore'
  | 'activeSessions';

export interface StreamPoint {
  timestamp: number;
  cpuUsage: number;
  memoryUsage: number;
  networkThroughput: number;
  threatScore: number;
  activeSessions: number;
  regionLoadNorth: number;
  regionLoadSouth: number;
  regionLoadWest: number;
}

export interface ActivityEvent {
  id: string;
  timestamp: number;
  severity: Severity;
  source: string;
  message: string;
  metric: string;
  value: number;
}

export interface TelemetryPacket {
  point: StreamPoint;
  event: ActivityEvent;
}

export interface MetricSummary {
  key: MetricKey;
  label: string;
  value: number;
  delta: number;
  suffix: string;
  tone: 'positive' | 'negative' | 'neutral';
}

export interface StreamFilters {
  timeRange: TimeRangeKey;
  chartType: ChartKind;
  severity: Severity | 'all';
  search: string;
  paused: boolean;
  visibleMetrics: MetricKey[];
}
