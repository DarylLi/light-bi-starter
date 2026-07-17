<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="isDark ? '切换为亮色主题' : '切换为暗色主题'"
    :title="isDark ? '切换为亮色主题' : '切换为暗色主题'"
    @click="toggleTheme"
  >
    <component :is="isDark ? BulbOutlined : BulbFilled" class="theme-toggle__icon" />
  </button>
</template>

<script setup>
import { computed } from 'vue';
import { BulbFilled, BulbOutlined } from '@ant-design/icons-vue';
import { useThemeMode } from '../../composables/useThemeMode';

// 暗色主题下用未点亮的灯泡 (还可以点亮切到亮色)，亮色主题下用点亮的灯泡，
// 图标状态即当前主题的直观提示，不用额外文案。
const { themeMode, toggleTheme } = useThemeMode();
const isDark = computed(() => themeMode.value === 'dark');
</script>

<style scoped lang="scss">
.theme-toggle {
  @include flex-center;
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(var(--bi-primary-rgb), 0.35);
  background: rgba(var(--bi-primary-rgb), 0.12);
  color: var(--bi-primary);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.15s ease;

  &:hover {
    background: rgba(var(--bi-primary-rgb), 0.22);
  }
  &:active {
    transform: scale(0.9);
  }
  &__icon {
    font-size: 16px;
  }
}
</style>
