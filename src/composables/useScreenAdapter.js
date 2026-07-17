import { ref, computed, onMounted } from "vue";
import { initFlexible } from "../utils/flexible";

/**
 * 用法:
 *   const { screenMode, isLarge, isMedium } = useScreenAdapter();
 * screenMode/isLarge/isMedium 目前没有组件在用 (DashboardLayout.vue 已经改成纯 CSS
 * 媒体查询做响应式排布，不需要 JS 按断点切换组件)，保留是因为 initFlexible 的核心副作用——
 * 动态设置 html 根字号，配合 postcss-pxtorem 让全站 px 随屏宽缩放——所有页面都依赖，
 * 断点信息本身也可能被将来需要按屏幕模式做 JS 逻辑判断 (而不是纯样式) 的地方用到。
 */
export function useScreenAdapter() {
  const screenMode = ref("large");

  onMounted(() => {
    initFlexible((bp) => {
      screenMode.value = bp.name;
    });
  });

  const isLarge = computed(() => screenMode.value === "large");
  const isMedium = computed(() => screenMode.value === "medium");

  return { screenMode, isLarge, isMedium };
}
