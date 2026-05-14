<script setup lang="ts">
import { computed } from 'vue';
import type { ActivityEvent } from '@/types/telemetry';
import { formatCompactNumber, formatTimestamp } from '@/utils/formatters';

const props = defineProps<{
  items: ActivityEvent[];
  loading: boolean;
}>();

const hasItems = computed(() => props.items.length > 0);
</script>

<template>
  <section class="panel activity-feed">
    <div class="panel-header">
      <div>
        <p class="eyebrow">Activity Feed</p>
        <h2>Live alerts and event trail</h2>
      </div>
      <span class="count-pill">{{ items.length }} events</span>
    </div>

    <div v-if="loading" class="feed-table feed-table--loading">
      <div class="feed-row feed-row--head">
        <span>Time</span>
        <span>Severity</span>
        <span>Source</span>
        <span>Metric</span>
        <span>Event</span>
        <span>Value</span>
      </div>
      <div v-for="row in 4" :key="row" class="feed-row feed-row--loading">
        <span class="skeleton-line skeleton-line--tiny" />
        <span class="skeleton-pill" />
        <span class="skeleton-line skeleton-line--short" />
        <span class="skeleton-line skeleton-line--tiny" />
        <span class="skeleton-line" />
        <span class="skeleton-line skeleton-line--tiny" />
      </div>
    </div>

    <div v-else-if="hasItems" class="feed-table">
      <div class="feed-row feed-row--head">
        <span>Time</span>
        <span>Severity</span>
        <span>Source</span>
        <span>Metric</span>
        <span>Event</span>
        <span>Value</span>
      </div>
      <div v-for="item in items" :key="item.id" class="feed-row">
        <span>{{ formatTimestamp(item.timestamp) }}</span>
        <span>
          <strong class="severity-badge" :data-severity="item.severity">
            {{ item.severity }}
          </strong>
        </span>
        <span>{{ item.source }}</span>
        <span>{{ item.metric }}</span>
        <span>{{ item.message }}</span>
        <span>{{ formatCompactNumber(item.value) }}</span>
      </div>
    </div>

    <div v-else class="empty-state">
      <p>No events match the current filters.</p>
    </div>
  </section>
</template>
