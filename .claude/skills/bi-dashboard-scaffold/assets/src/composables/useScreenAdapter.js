import { ref, computed, onMounted } from 'vue';
import { initFlexible } from '../utils/flexible';

/**
 * 用法:
 *   const { screenMode, isLarge, isMedium } = useScreenAdapter();
 *   <LargeDashboard v-if="isLarge" />
 *   <MediumDashboard v-else />
 */
export function useScreenAdapter() {
  const screenMode = ref('large');

  onMounted(() => {
    initFlexible((bp) => {
      screenMode.value = bp.name;
    });
  });

  const isLarge = computed(() => screenMode.value === 'large');
  const isMedium = computed(() => screenMode.value === 'medium');

  return { screenMode, isLarge, isMedium };
}
