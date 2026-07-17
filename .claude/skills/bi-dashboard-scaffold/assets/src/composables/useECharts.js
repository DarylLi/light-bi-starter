import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import * as echarts from 'echarts';

/**
 * @param {import('vue').Ref<HTMLElement>} domRef  图表容器 dom ref
 * @param {import('vue').Ref<object>|object} optionRef  echarts option (可为 ref 以支持响应式更新)
 * @param {object} [config]
 * @param {string} [config.theme]  echarts 主题名
 */
export function useECharts(domRef, optionRef, config = {}) {
  const chartInstance = ref(null);
  let resizeObserver = null;

  const getOption = () => (optionRef && 'value' in optionRef ? optionRef.value : optionRef);

  const render = () => {
    if (!chartInstance.value) return;
    chartInstance.value.setOption(getOption(), true);
  };

  const resize = () => {
    chartInstance.value && chartInstance.value.resize();
  };

  onMounted(async () => {
    await nextTick();
    if (!domRef.value) return;

    chartInstance.value = echarts.init(domRef.value, config.theme || 'dark');
    render();

    // ResizeObserver 比 window.resize 更精准：容器因 rem/flex 布局变化时也能感知
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(domRef.value);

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

  return { chartInstance, resize, render };
}
