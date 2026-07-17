<template>
  <div class="dashboard-root">
    <DashboardLayout />
  </div>
</template>

<script setup>
import DashboardLayout from "../layouts/DashboardLayout.vue";
import { useScreenAdapter } from "../composables/useScreenAdapter";

// DashboardLayout 本身已经是响应式的单一实现 (CSS 媒体查询按屏宽重排网格)，这里不再需要
// isLarge/isMedium 做组件级 v-if 切换。但 useScreenAdapter 内部的 initFlexible 副作用
// (动态设置 html 根字号，配合 postcss-pxtorem 让全站 px 值随屏宽缩放) 仍然要跑，
// 所以继续调用它，只是不用它返回的断点信息。
useScreenAdapter();
</script>

<style scoped lang="scss">
.dashboard-root {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
