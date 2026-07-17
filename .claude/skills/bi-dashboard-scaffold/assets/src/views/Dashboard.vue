<template>
  <div class="dashboard-root">
    <LargeDashboard v-if="isLarge" />
    <MediumDashboard v-else />
  </div>
</template>

<script setup>
import LargeDashboard from "../layouts/LargeDashboard.vue";
import MediumDashboard from "../layouts/MediumDashboard.vue";
import { useScreenAdapter } from "../composables/useScreenAdapter";

const { isLarge } = useScreenAdapter();
</script>

<style scoped>
.dashboard-root {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
