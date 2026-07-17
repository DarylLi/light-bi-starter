<template>
  <div class="base-chart" ref="chartDom"></div>
</template>

<script setup>
import { ref, toRef } from 'vue';
import { useECharts } from '../../composables/useECharts';

const props = defineProps({
  option: { type: Object, required: true },
  theme: { type: String, default: 'dark' },
});

const chartDom = ref(null);
const optionRef = toRef(props, 'option');

const { chartInstance, resize } = useECharts(chartDom, optionRef, { theme: props.theme });

defineExpose({ chartInstance, resize });
</script>

<style scoped>
.base-chart {
  width: 100%;
  height: 100%;
  min-height: 200px;
}
</style>
