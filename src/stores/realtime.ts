import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { parseTelemetryPacket } from '@/services/schema';
import { StreamSimulator } from '@/services/streamSimulator';
import type {
  ActivityEvent,
  ChartKind,
  ConnectionStatus,
  MetricKey,
  MetricSummary,
  Severity,
  StreamFilters,
  StreamPoint,
  TimeRangeKey,
} from '@/types/telemetry';

const HISTORY_LIMIT = 240;
const FEED_LIMIT = 80;

const timeRangeMap: Record<TimeRangeKey, number> = {
  '1m': 60 * 1000,
  '5m': 5 * 60 * 1000,
  '15m': 15 * 60 * 1000,
  '1h': 60 * 60 * 1000,
};

const metricMeta: Record<MetricKey, { label: string; suffix: string }> = {
  cpuUsage: { label: 'CPU Usage', suffix: '%' },
  memoryUsage: { label: 'Memory Pressure', suffix: '%' },
  networkThroughput: { label: 'Network Throughput', suffix: 'GB/s' },
  threatScore: { label: 'Threat Score', suffix: '' },
  activeSessions: { label: 'Active Sessions', suffix: '' },
};

const seedPoints = (): StreamPoint[] => {
  const points: StreamPoint[] = [];
  let timestamp = Date.now() - 59_000;
  let cpu = 34;
  let memory = 49;
  let throughput = 6.2;
  let threat = 18;
  let sessions = 1200;
  let north = 46;
  let south = 42;
  let west = 54;

  for (let index = 0; index < 48; index += 1) {
    cpu += Math.random() * 4 - 2;
    memory += Math.random() * 3 - 1.5;
    throughput += Math.random() * 0.4 - 0.2;
    threat += Math.random() * 5 - 2.5;
    sessions += Math.random() * 50 - 25;
    north += Math.random() * 4 - 2;
    south += Math.random() * 4 - 2;
    west += Math.random() * 4 - 2;
    timestamp += 1250;

    points.push({
      timestamp,
      cpuUsage: Number(cpu.toFixed(2)),
      memoryUsage: Number(memory.toFixed(2)),
      networkThroughput: Number(throughput.toFixed(2)),
      threatScore: Number(threat.toFixed(2)),
      activeSessions: Math.round(sessions),
      regionLoadNorth: Number(north.toFixed(2)),
      regionLoadSouth: Number(south.toFixed(2)),
      regionLoadWest: Number(west.toFixed(2)),
    });
  }

  return points;
};

export const useRealtimeStore = defineStore('realtime', () => {
  const stream = ref<StreamSimulator | null>(null);
  const status = ref<ConnectionStatus>('connecting');
  const points = ref<StreamPoint[]>(seedPoints());
  const feed = ref<ActivityEvent[]>([]);
  const latestError = ref<string>('');
  const filters = ref<StreamFilters>({
    timeRange: '5m',
    chartType: 'line',
    severity: 'all',
    search: '',
    paused: false,
    visibleMetrics: ['cpuUsage', 'memoryUsage', 'networkThroughput', 'threatScore'],
  });

  const hydrateStream = (): void => {
    stream.value = new StreamSimulator({
      onMessage: (payload) => {
        try {
          const packet = parseTelemetryPacket(payload);
          latestError.value = '';
          points.value = [...points.value, packet.point].slice(-HISTORY_LIMIT);
          feed.value = [packet.event, ...feed.value].slice(0, FEED_LIMIT);
        } catch (error) {
          latestError.value = error instanceof Error ? error.message : 'Malformed telemetry payload rejected.';
          status.value = 'error';
        }
      },
      onStatus: (nextStatus) => {
        status.value = filters.value.paused ? 'paused' : nextStatus;
      },
      onError: (error) => {
        latestError.value = error.message;
      },
    });

    stream.value.start();
  };

  const destroyStream = (): void => {
    stream.value?.stop();
    stream.value = null;
  };

  const togglePause = (): void => {
    filters.value.paused = !filters.value.paused;

    if (filters.value.paused) {
      stream.value?.pause();
      status.value = 'paused';
      return;
    }

    stream.value?.resume();
  };

  const setTimeRange = (value: TimeRangeKey): void => {
    filters.value.timeRange = value;
  };

  const setChartType = (value: ChartKind): void => {
    filters.value.chartType = value;
  };

  const setSeverity = (value: Severity | 'all'): void => {
    filters.value.severity = value;
  };

  const setSearch = (value: string): void => {
    filters.value.search = value;
  };

  const toggleMetric = (value: MetricKey): void => {
    const visible = filters.value.visibleMetrics;
    filters.value.visibleMetrics = visible.includes(value)
      ? visible.filter((item) => item !== value)
      : [...visible, value];
  };

  const filteredPoints = computed(() => {
    const cutoff = Date.now() - timeRangeMap[filters.value.timeRange];
    return points.value.filter((point) => point.timestamp >= cutoff);
  });

  const filteredFeed = computed(() => {
    const query = filters.value.search.trim().toLowerCase();

    return feed.value.filter((event) => {
      const severityMatch = filters.value.severity === 'all' || event.severity === filters.value.severity;
      const haystack = [
        event.source,
        event.message,
        event.metric,
        event.severity,
        String(event.value),
        new Date(event.timestamp).toLocaleTimeString(),
      ]
        .join(' ')
        .toLowerCase();
      const searchMatch = query.length === 0 || haystack.includes(query);

      return severityMatch && searchMatch;
    });
  });

  const metricSummaries = computed<MetricSummary[]>(() => {
    const entries = filteredPoints.value;
    const last = entries.at(-1);
    const previous = entries.at(-2);

    if (!last) {
      return [];
    }

    return (Object.keys(metricMeta) as MetricKey[]).map((key) => {
      const value = last[key];
      const previousValue = previous?.[key] ?? value;
      const delta = Number((value - previousValue).toFixed(2));
      const tone =
        key === 'threatScore' || key === 'memoryUsage' || key === 'cpuUsage'
          ? delta > 0
            ? 'negative'
            : delta < 0
              ? 'positive'
              : 'neutral'
          : delta >= 0
            ? 'positive'
            : 'negative';

      return {
        key,
        label: metricMeta[key].label,
        value,
        delta,
        suffix: metricMeta[key].suffix,
        tone,
      };
    });
  });

  return {
    destroyStream,
    feed,
    filteredFeed,
    filteredPoints,
    filters,
    hydrateStream,
    latestError,
    metricSummaries,
    points,
    setChartType,
    setSearch,
    setSeverity,
    setTimeRange,
    status,
    toggleMetric,
    togglePause,
  };
});
