<template>
  <div class="large-dashboard">
    <header class="large-dashboard__header">数据可视化大屏</header>

    <div class="large-dashboard__grid">
      <section class="panel panel--tall"><BaseChart :option="lineOption" /></section>
      <section class="panel"><BaseChart :option="barOption" /></section>
      <section class="panel"><BaseChart :option="pieOption" /></section>
      <section class="panel panel--wide"><BaseChart :option="lineOption" /></section>
    </div>

    <ChatBox />
  </div>
</template>

<script setup>
import BaseChart from '../components/charts/BaseChart.vue';
import ChatBox from '../components/chat/ChatBox.vue';
import { lineOption, barOption, pieOption } from './mockOptions';
</script>

<style scoped>
/* 以下数值均按 1920x1080 设计稿书写，构建时会被 postcss-pxtorem 转换为 rem */
.large-dashboard {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 24px;
  box-sizing: border-box;
  background: radial-gradient(circle at top, #0c1c33 0%, #060d1b 70%);
  color: #e6f1ff;
}
.large-dashboard__header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 4px;
}
.large-dashboard__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 20px;
  height: calc(100% - 88px);
}
.panel {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(64, 160, 255, 0.2);
  border-radius: 8px;
  padding: 16px;
}
.panel--tall { grid-row: span 2; }
.panel--wide { grid-column: span 2; }
</style>
