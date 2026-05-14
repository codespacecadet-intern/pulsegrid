<script setup lang="ts">
import { computed } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import type { ComposeOption } from 'echarts/core';
import type { BarSeriesOption } from 'echarts/charts';
import type { GridComponentOption, TooltipComponentOption } from 'echarts/components';
import type { StreamPoint } from '@/types/telemetry';

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent]);

type EChartsOption = ComposeOption<GridComponentOption | TooltipComponentOption | BarSeriesOption>;

const props = defineProps<{
  latestPoint: StreamPoint | undefined;
  theme: 'dark' | 'light';
}>();

const chartTokens = computed(() =>
  props.theme === 'light'
    ? {
        muted: '#59728d',
        axis: 'rgba(80, 111, 151, 0.24)',
        split: 'rgba(80, 111, 151, 0.16)',
        tooltipBackground: 'rgba(255, 255, 255, 0.98)',
        tooltipBorder: 'rgba(59, 116, 205, 0.24)',
      }
    : {
        muted: '#8fa3bf',
        axis: 'rgba(133, 158, 195, 0.2)',
        split: 'rgba(133, 158, 195, 0.12)',
        tooltipBackground: 'rgba(7, 17, 34, 0.94)',
        tooltipBorder: 'rgba(127, 166, 255, 0.28)',
      },
);

const option = computed<EChartsOption>(() => ({
  animationDuration: 280,
  animationDurationUpdate: 280,
  grid: {
    top: 10,
    right: 6,
    bottom: 12,
    left: 8,
    containLabel: true,
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: chartTokens.value.tooltipBackground,
    borderColor: chartTokens.value.tooltipBorder,
  },
  xAxis: {
    type: 'category',
    data: ['North', 'South', 'West'],
    axisLabel: { color: chartTokens.value.muted },
    axisLine: { lineStyle: { color: chartTokens.value.axis } },
  },
  yAxis: {
    type: 'value',
    max: 100,
    axisLabel: { color: chartTokens.value.muted },
    splitLine: { lineStyle: { color: chartTokens.value.split } },
  },
  series: [
    {
      type: 'bar',
      barWidth: '42%',
      data: props.latestPoint
        ? [
            props.latestPoint.regionLoadNorth,
            props.latestPoint.regionLoadSouth,
            props.latestPoint.regionLoadWest,
          ]
        : [0, 0, 0],
      itemStyle: {
        color: props.theme === 'light' ? '#2f7ae5' : '#68a7ff',
        borderRadius: [12, 12, 0, 0],
      },
    },
  ],
}));
</script>

<template>
  <div class="mini-chart">
    <VChart :option="option" autoresize />
  </div>
</template>
