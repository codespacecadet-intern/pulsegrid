<script setup lang="ts">
import type { ChartKind, MetricKey, Severity, StreamFilters, TimeRangeKey } from '@/types/telemetry';

defineProps<{
  filters: StreamFilters;
}>();

const emit = defineEmits<{
  (event: 'toggle-pause'): void;
  (event: 'set-time-range', value: TimeRangeKey): void;
  (event: 'set-chart-type', value: ChartKind): void;
  (event: 'set-severity', value: Severity | 'all'): void;
  (event: 'set-search', value: string): void;
  (event: 'toggle-metric', value: MetricKey): void;
}>();

const timeRanges: TimeRangeKey[] = ['1m', '5m', '15m', '1h'];
const chartTypes: ChartKind[] = ['line', 'area', 'bar'];
const severities: Array<Severity | 'all'> = ['all', 'critical', 'high', 'medium', 'low', 'info'];
const metrics: Array<{ key: MetricKey; label: string }> = [
  { key: 'cpuUsage', label: 'CPU' },
  { key: 'memoryUsage', label: 'Memory' },
  { key: 'networkThroughput', label: 'Network' },
  { key: 'threatScore', label: 'Threat' },
  { key: 'activeSessions', label: 'Sessions' },
];
</script>

<template>
  <section class="dashboard-controls panel">
    <div class="control-group">
      <span class="group-label">Stream</span>
      <button class="primary-button" type="button" @click="emit('toggle-pause')">
        {{ filters.paused ? 'Resume live feed' : 'Pause live feed' }}
      </button>
    </div>

    <div class="control-group">
      <span class="group-label">Time Range</span>
      <div class="segmented">
        <button
          v-for="range in timeRanges"
          :key="range"
          type="button"
          :class="{ active: filters.timeRange === range }"
          @click="emit('set-time-range', range)"
        >
          {{ range }}
        </button>
      </div>
    </div>

    <div class="control-group">
      <span class="group-label">Chart Mode</span>
      <div class="segmented">
        <button
          v-for="type in chartTypes"
          :key="type"
          type="button"
          :class="{ active: filters.chartType === type }"
          @click="emit('set-chart-type', type)"
        >
          {{ type }}
        </button>
      </div>
    </div>

    <div class="control-group">
      <span class="group-label">Severity</span>
      <select :value="filters.severity" @change="emit('set-severity', ($event.target as HTMLSelectElement).value as Severity | 'all')">
        <option v-for="severity in severities" :key="severity" :value="severity">
          {{ severity }}
        </option>
      </select>
    </div>

    <div class="control-group search-group">
      <span class="group-label">Search Feed</span>
      <input
        :value="filters.search"
        type="search"
        placeholder="Search logs, source, metric"
        @input="emit('set-search', ($event.target as HTMLInputElement).value)"
      />
    </div>

    <div class="control-group">
      <span class="group-label">Visible Datasets</span>
      <div class="toggle-grid">
        <label v-for="metric in metrics" :key="metric.key">
          <input
            :checked="filters.visibleMetrics.includes(metric.key)"
            type="checkbox"
            @change="emit('toggle-metric', metric.key)"
          />
          <span>{{ metric.label }}</span>
        </label>
      </div>
    </div>
  </section>
</template>
