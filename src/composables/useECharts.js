import { ref, onMounted, onBeforeUnmount, watch, nextTick, isRef } from 'vue';
import * as echarts from 'echarts';

/**
 * @param {import('vue').Ref<HTMLElement>} domRef  图表容器 dom ref
 * @param {import('vue').Ref<object>|object} optionRef  echarts option (可为 ref 以支持响应式更新)
 * @param {object} [config]
 * @param {string|import('vue').Ref<string>} [config.theme]  echarts 主题名 (可为 ref，
 *   明暗切换时会自动 dispose 旧实例、用新主题重新 init —— ECharts 的 theme 只在 init
 *   时生效，不支持在已有实例上热替换)
 */
export function useECharts(domRef, optionRef, config = {}) {
  const chartInstance = ref(null);
  let resizeObserver = null;

  const getOption = () => (optionRef && 'value' in optionRef ? optionRef.value : optionRef);
  const getTheme = () => (isRef(config.theme) ? config.theme.value : config.theme) || 'bi-dark';

  const render = () => {
    if (!chartInstance.value) return;
    chartInstance.value.setOption(getOption(), true);
  };

  const resize = () => {
    chartInstance.value && chartInstance.value.resize();
  };

  const initChart = () => {
    if (!domRef.value) return;
    chartInstance.value = echarts.init(domRef.value, getTheme());
    render();
  };

  onMounted(async () => {
    await nextTick();
    initChart();

    // ResizeObserver 比 window.resize 更精准：容器因 rem/flex 布局变化时也能感知
    resizeObserver = new ResizeObserver(() => resize());
    domRef.value && resizeObserver.observe(domRef.value);

    // html 根字号变化 (中屏/大屏切换) 会改变所有 rem 容器尺寸，这里再兜底监听一次
    window.addEventListener('resize', resize);
  });

  onBeforeUnmount(() => {
    resizeObserver && resizeObserver.disconnect();
    window.removeEventListener('resize', resize);
    chartInstance.value && chartInstance.value.dispose();
  });

  if (optionRef && 'value' in optionRef) {
    watch(optionRef, () => render(), { deep: true });
  }

  // 主题切换：整个实例重建 (dispose + init)，而不是 setOption，因为 registerTheme
  // 注册的调色板/文字色只在 echarts.init() 那一刻读取一次
  if (isRef(config.theme)) {
    watch(config.theme, () => {
      chartInstance.value && chartInstance.value.dispose();
      initChart();
    });
  }

  return { chartInstance, resize, render };
}
