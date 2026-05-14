<script setup lang="ts">
defineProps<{
  statusLabel: string;
  statusTone: 'live' | 'muted' | 'warning' | 'danger';
  updatedAt: string;
  theme: 'dark' | 'light';
}>();

const emit = defineEmits<{
  (event: 'toggle-theme'): void;
}>();
</script>

<template>
  <header class="shell-header">
    <div class="header-copy">
      <div class="header-topline">
        <p class="eyebrow">Stage 5A Real-Time Visualization Platform</p>
      </div>
      <h1>PulseGrid Command Center</h1>
      <p class="subtitle">
        A live telemetry workspace for infrastructure health, anomaly signals, and traffic intelligence.
      </p>
    </div>

    <div class="header-status">
      <div class="header-actions">
        <button
          class="theme-button"
          type="button"
          :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="emit('toggle-theme')"
        >
          <svg v-if="theme === 'dark'" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" fill="currentColor" />
            <path
              d="M12 2.5v2.25M12 19.25v2.25M4.93 4.93l1.6 1.6M17.47 17.47l1.6 1.6M2.5 12h2.25M19.25 12h2.25M4.93 19.07l1.6-1.6M17.47 6.53l1.6-1.6"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-width="1.6"
            />
          </svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M19.5 14.6A8.5 8.5 0 0 1 9.4 4.5a8.8 8.8 0 1 0 10.1 10.1Z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>
      <div class="status-chip" :data-tone="statusTone">
        <span class="status-dot" />
        {{ statusLabel }}
      </div>
      <div class="last-updated">Last packet {{ updatedAt }}</div>
    </div>
  </header>
</template>
