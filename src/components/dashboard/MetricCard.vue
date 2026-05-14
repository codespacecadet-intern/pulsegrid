<script setup lang="ts">
import { computed } from 'vue';
import type { MetricSummary } from '@/types/telemetry';
import { formatCompactNumber, formatPercent, formatThroughput } from '@/utils/formatters';

const props = defineProps<{
  metric: MetricSummary;
}>();

const displayValue = computed(() => {
  if (props.metric.key === 'cpuUsage' || props.metric.key === 'memoryUsage') {
    return formatPercent(props.metric.value);
  }

  if (props.metric.key === 'networkThroughput') {
    return formatThroughput(props.metric.value);
  }

  return formatCompactNumber(props.metric.value);
});

const deltaPrefix = computed(() => (props.metric.delta > 0 ? '+' : ''));
</script>

<template>
  <article class="metric-card" :data-tone="metric.tone">
    <div class="metric-head">
      <span>{{ metric.label }}</span>
      <span class="metric-pulse" />
    </div>
    <strong>{{ displayValue }}</strong>
    <p>
      {{ deltaPrefix }}{{ metric.delta.toFixed(metric.key === 'activeSessions' ? 0 : 1) }}{{ metric.suffix }}
      vs previous sample
    </p>
  </article>
</template>
