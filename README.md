# PulseGrid Real-Time Data Visualization Platform

PulseGrid is a production-style real-time analytics dashboard built with Vue 3, TypeScript, Pinia, and ECharts. It simulates a resilient telemetry stream and visualizes operational data through live charts, metric cards, and an activity feed designed for monitoring use cases such as DevOps, cybersecurity, logistics, and trading systems.

## Features

- Real-time mocked streaming engine with reconnect backoff and error states
- Smooth line, area, and bar chart modes powered by reusable chart components
- Live metric cards for CPU, memory, throughput, threat score, and active sessions
- Filterable activity feed with severity badges, newest-first ordering, and search
- Pause and resume controls, time-range switching, chart switching, and dataset toggles
- Responsive layout for desktop, tablet, and mobile
- Dark and light mode support
- Runtime payload validation with Zod to reject malformed data safely

## Stack

- Vue 3
- TypeScript
- Pinia
- ECharts with `vue-echarts`
- Zod
- Vite

## Setup

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

## Architecture

```text
src/
  components/
    charts/         reusable real-time chart components
    dashboard/      metric cards, controls, activity feed
    layout/         shell and header
  services/         stream simulator and payload validation
  stores/           centralized Pinia store for streaming state
  styles/           global theme and responsive layout styles
  types/            shared TypeScript models
  utils/            formatting helpers
```

## State Management Strategy

Pinia is used as the centralized state layer.

- `useRealtimeStore` owns connection state, time-series history, activity feed state, filters, and user controls.
- Incoming telemetry packets are validated before being committed to store state.
- The store keeps bounded history sizes to avoid memory growth during long sessions.
- Derived UI state such as filtered feed rows and metric summaries is exposed through computed values instead of duplicated state.

## Data Streaming Approach

The project uses a mocked streaming generator implemented in `src/services/streamSimulator.ts`.

- The simulator emits telemetry packets on a timed interval.
- Randomized drift is applied to each metric to create lifelike fluctuations.
- A controlled failure path simulates temporary disconnects.
- Reconnect attempts use exponential backoff behavior.
- The app surfaces reconnecting and degraded states without crashing the UI.

This approach satisfies the real-time requirement while keeping the project self-contained and easy to review.

## Rendering Optimization Decisions

- Bounded history: the store caps chart history and feed size to prevent unbounded memory use.
- Efficient updates: state updates append only the newest packet instead of rebuilding large structures beyond the capped slice.
- Computed selectors: filtered data and summaries are derived lazily.
- Reusable chart layer: a single configurable chart component switches between line, area, and bar modes.
- Smooth animation tuning: ECharts update durations are kept short to avoid flicker during continuous updates.
- Cleanup discipline: intervals and reconnect timers are stopped during component teardown.

## Security And Stability

- All incoming payloads are validated with Zod before rendering.
- The stream simulator never injects HTML and the UI does not use unsafe DOM insertion.
- Reconnect attempts surface user-friendly degradation feedback.
- Errors are contained in state and shown in the UI instead of throwing render-breaking exceptions.

## Trade-Offs

- A mocked stream was chosen over a live backend so the submission is portable and deterministic for evaluators.
- ECharts was selected for strong real-time update support and smooth animation without having to build low-level rendering logic.
- History length is intentionally capped for consistent performance; this favors responsiveness over unlimited historical exploration.

## Submission Notes

- Main dashboard entry: `src/App.vue`
- Centralized store: `src/stores/realtime.ts`
- Stream simulator: `src/services/streamSimulator.ts`
- Payload validation: `src/services/schema.ts`

This project is ready to be pushed to GitHub and deployed on Vercel or any static host that supports Vite builds.
