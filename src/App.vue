<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue';
import ActivityFeed from '@/components/dashboard/ActivityFeed.vue';
import DashboardControls from '@/components/dashboard/DashboardControls.vue';
import MetricCard from '@/components/dashboard/MetricCard.vue';
import ShellHeader from '@/components/layout/ShellHeader.vue';
import { useRealtimeStore } from '@/stores/realtime';
import { formatTimestamp } from '@/utils/formatters';

const store = useRealtimeStore();
const BaseChart = defineAsyncComponent(() => import('@/components/charts/BaseChart.vue'));
const RegionLoadChart = defineAsyncComponent(() => import('@/components/charts/RegionLoadChart.vue'));
const theme = ref<'dark' | 'light'>('dark');

onMounted(() => {
  store.hydrateStream();
});

onBeforeUnmount(() => {
  store.destroyStream();
});

watchEffect(() => {
  document.documentElement.dataset.theme = theme.value;
});

const latestPoint = computed(() => store.filteredPoints.at(-1));
const updatedAt = computed(() => (latestPoint.value ? formatTimestamp(latestPoint.value.timestamp) : '--:--:--'));
const isInitialLoading = computed(() => store.status === 'connecting' && store.feed.length === 0);

const statusLabel = computed(() => {
  switch (store.status) {
    case 'live':
      return 'Live stream stable';
    case 'paused':
      return 'Streaming paused';
    case 'reconnecting':
      return 'Reconnecting telemetry';
    case 'error':
      return 'Degraded connection';
    default:
      return 'Connecting to source';
  }
});

const statusTone = computed<'live' | 'muted' | 'warning' | 'danger'>(() => {
  if (store.status === 'live') {
    return 'live';
  }
  if (store.status === 'paused' || store.status === 'connecting') {
    return 'muted';
  }
  if (store.status === 'reconnecting') {
    return 'warning';
  }
  return 'danger';
});

const insights = computed(() => {
  const last = latestPoint.value;

  if (!last) {
    return [];
  }

  return [
    {
      title: 'Anomaly posture',
      value: `${Math.round(last.threatScore)} / 100`,
      body: last.threatScore > 70 ? 'Escalating. Security telemetry is trending above normal baseline.' : 'Contained. Threat exposure is within expected drift.',
    },
    {
      title: 'Throughput health',
      value: `${last.networkThroughput.toFixed(1)} GB/s`,
      body: last.networkThroughput > 10 ? 'High-volume traffic is flowing cleanly through the pipeline.' : 'Traffic remains moderate with enough headroom for sudden spikes.',
    },
    {
      title: 'Session demand',
      value: `${Math.round(last.activeSessions)}`,
      body: last.activeSessions > 1800 ? 'Demand is elevated. Consider autoscaling before saturation.' : 'Active session volume is healthy and below stress levels.',
    },
  ];
});

const toggleTheme = (): void => {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
};
</script>

<template>
  <main class="app-shell">
    <div class="ambient ambient-one" />
    <div class="ambient ambient-two" />

    <ShellHeader
      :status-label="statusLabel"
      :status-tone="statusTone"
      :updated-at="updatedAt"
      :theme="theme"
      @toggle-theme="toggleTheme"
    />

    <div v-if="store.latestError" class="error-banner">
      {{ store.latestError }}
    </div>

    <DashboardControls
      :filters="store.filters"
      @toggle-pause="store.togglePause"
      @set-time-range="store.setTimeRange"
      @set-chart-type="store.setChartType"
      @set-severity="store.setSeverity"
      @set-search="store.setSearch"
      @toggle-metric="store.toggleMetric"
    />

    <section class="metric-grid">
      <MetricCard v-for="metric in store.metricSummaries" :key="metric.key" :metric="metric" />
    </section>

    <section class="chart-layout">
      <article class="panel chart-panel chart-panel--primary">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Telemetry Timeline</p>
            <h2>Streaming operational metrics</h2>
          </div>
          <span class="count-pill">{{ store.filteredPoints.length }} samples</span>
        </div>

        <div v-if="isInitialLoading" class="loading-panel">
          <div class="loading-copy">
            <span class="loading-kicker">Syncing telemetry</span>
            <h3>Preparing the live chart stream</h3>
            <p>Connecting to the mock transport, validating packets, and warming up the visualization layer.</p>
          </div>
          <div class="loading-bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
        <BaseChart
          v-else
          :points="store.filteredPoints"
          :chart-type="store.filters.chartType"
          :visible-metrics="store.filters.visibleMetrics"
          :theme="theme"
        />
      </article>

      <aside class="chart-side">
        <article class="panel chart-panel">
          <div class="panel-header">
            <div>
              <p class="eyebrow">Regional Distribution</p>
              <h2>Load by zone</h2>
            </div>
          </div>
          <div v-if="isInitialLoading" class="mini-loading-state">
            <span class="mini-loading-dot" />
            <p>Calibrating regional channels</p>
          </div>
          <RegionLoadChart v-else :latest-point="latestPoint" :theme="theme" />
        </article>

        <article class="panel insight-panel">
          <div class="panel-header">
            <div>
              <p class="eyebrow">Analyst Notes</p>
              <h2>Instant insights</h2>
            </div>
          </div>
          <div v-if="isInitialLoading" class="insight-list insight-list--loading">
            <article v-for="placeholder in 3" :key="placeholder" class="insight-item insight-item--loading">
              <span class="skeleton-line skeleton-line--short" />
              <strong class="skeleton-line skeleton-line--value" />
              <p class="skeleton-line" />
            </article>
          </div>
          <div v-else class="insight-list">
            <article v-for="insight in insights" :key="insight.title" class="insight-item">
              <span>{{ insight.title }}</span>
              <strong>{{ insight.value }}</strong>
              <p>{{ insight.body }}</p>
            </article>
          </div>
        </article>
      </aside>
    </section>

    <ActivityFeed :items="store.filteredFeed" :loading="isInitialLoading" />
  </main>
</template>
