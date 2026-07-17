<script setup>
import { computed } from 'vue';
import { getAntdTheme } from './config/theme.config';
import { useThemeMode } from './composables/useThemeMode';
import Dashboard from './views/Dashboard.vue';

// themeMode 是全局单例，任何组件 (比如页头的 ThemeToggle) 切换它都会让这里的
// computed 重新求值，antd v4 的 ConfigProvider 会据此热更新所有组件的 CSS-in-JS 样式，
// 不需要手动刷新/重新挂载。
const { themeMode } = useThemeMode();
const antdTheme = computed(() => getAntdTheme(themeMode.value));
</script>

<template>
  <a-config-provider :theme="antdTheme">
    <Dashboard />
  </a-config-provider>
</template>
