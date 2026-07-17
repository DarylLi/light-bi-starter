<template>
  <div class="base-chart" ref="chartDom"></div>
</template>

<script setup>
import { ref, toRef, computed } from 'vue';
import { useECharts } from '../../composables/useECharts';
import { useThemeMode } from '../../composables/useThemeMode';
import { ECHARTS_THEME_NAMES } from '../../config/echartsTheme';

const props = defineProps({
  option: { type: Object, required: true },
  // 不传时跟随全局明暗主题自动选 'bi-dark' / 'bi-light' (见 src/config/echartsTheme.js)；
  // 显式传值可以覆盖 (比如某个图表就是要固定用某个主题)。
  theme: { type: String, default: '' },
});

const chartDom = ref(null);
const optionRef = toRef(props, 'option');

const { themeMode } = useThemeMode();
const themeRef = computed(() => props.theme || ECHARTS_THEME_NAMES[themeMode.value]);

const { chartInstance, resize } = useECharts(chartDom, optionRef, { theme: themeRef });

defineExpose({ chartInstance, resize });
</script>

<style scoped lang="scss">
.base-chart {
  width: 100%;
  height: 100%;
  min-height: 200px;
}
</style>
