<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { BarChart, LineChart } from 'echarts/charts';
import type { ComposeOption } from 'echarts/core';
import type {
  BarSeriesOption,
  LineSeriesOption,
} from 'echarts/charts';
import type {
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ChartKind, MetricKey, StreamPoint } from '@/types/telemetry';
import { formatTimestamp } from '@/utils/formatters';

use([CanvasRenderer, GridComponent, LegendComponent, TooltipComponent, LineChart, BarChart]);

type EChartsOption = ComposeOption<
  GridComponentOption | LegendComponentOption | TooltipComponentOption | LineSeriesOption | BarSeriesOption
>;

const props = defineProps<{
  points: StreamPoint[];
  chartType: ChartKind;
  visibleMetrics: MetricKey[];
  theme: 'dark' | 'light';
}>();

const palette: Record<MetricKey, string> = {
  cpuUsage: '#3ddc97',
  memoryUsage: '#ffb84d',
  networkThroughput: '#68a7ff',
  threatScore: '#ff637d',
  activeSessions: '#c792ff',
};

const labels: Record<MetricKey, string> = {
  cpuUsage: 'CPU',
  memoryUsage: 'Memory',
  networkThroughput: 'Network',
  threatScore: 'Threat',
  activeSessions: 'Sessions',
};

const chartTokens = computed(() =>
  props.theme === 'light'
    ? {
        text: '#23415f',
        muted: '#59728d',
        axis: 'rgba(80, 111, 151, 0.24)',
        split: 'rgba(80, 111, 151, 0.16)',
        tooltipBackground: 'rgba(255, 255, 255, 0.98)',
        tooltipBorder: 'rgba(59, 116, 205, 0.24)',
        tooltipText: '#102033',
      }
    : {
        text: '#bfd0e8',
        muted: '#8fa3bf',
        axis: 'rgba(133, 158, 195, 0.2)',
        split: 'rgba(133, 158, 195, 0.12)',
        tooltipBackground: 'rgba(7, 17, 34, 0.94)',
        tooltipBorder: 'rgba(127, 166, 255, 0.28)',
        tooltipText: '#eef4ff',
      },
);

const option = computed<EChartsOption>(() => ({
  animation: true,
  animationDuration: 260,
  animationDurationUpdate: 320,
  animationEasing: 'cubicOut',
  animationEasingUpdate: 'quarticOut',
  textStyle: {
    fontFamily: 'IBM Plex Sans, Segoe UI, sans-serif',
  },
  grid: {
    top: 48,
    right: 14,
    bottom: 26,
    left: 10,
    containLabel: true,
  },
  legend: {
    top: 10,
    textStyle: {
      color: chartTokens.value.text,
      fontSize: 12,
    },
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: chartTokens.value.tooltipBackground,
    borderColor: chartTokens.value.tooltipBorder,
    textStyle: {
      color: chartTokens.value.tooltipText,
    },
  },
  xAxis: {
    type: 'category',
    boundaryGap: props.chartType === 'bar',
    data: props.points.map((point) => formatTimestamp(point.timestamp)),
    axisLabel: {
      color: chartTokens.value.muted,
      fontSize: 11,
      interval: 'auto',
    },
    axisLine: {
      lineStyle: {
        color: chartTokens.value.axis,
      },
    },
  },
  yAxis: {
    type: 'value',
    splitLine: {
      lineStyle: {
        color: chartTokens.value.split,
      },
    },
    axisLabel: {
      color: chartTokens.value.muted,
      fontSize: 11,
    },
  },
  series: props.visibleMetrics.map((metric) => ({
    name: labels[metric],
    type: props.chartType === 'bar' ? 'bar' : 'line',
    data: props.points.map((point) => point[metric]),
    showSymbol: false,
    smooth: props.chartType !== 'bar',
    lineStyle: {
      width: 2.4,
      color: palette[metric],
    },
    itemStyle: {
      color: palette[metric],
    },
    areaStyle:
      props.chartType === 'area'
        ? {
            color: palette[metric],
            opacity: props.theme === 'light' ? 0.12 : 0.16,
          }
        : undefined,
    emphasis: {
      focus: 'series',
    },
  })),
}));
</script>

<template>
  <div class="chart-frame">
    <VChart :option="option" autoresize />
  </div>
</template>
