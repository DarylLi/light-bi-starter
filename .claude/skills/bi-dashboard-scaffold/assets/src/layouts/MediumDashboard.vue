<template>
  <div class="medium-dashboard">
    <header class="medium-dashboard__header">数据看板</header>

    <div class="medium-dashboard__grid">
      <section class="panel"><BaseChart :option="lineOption" /></section>
      <section class="panel"><BaseChart :option="barOption" /></section>
      <section class="panel"><BaseChart :option="pieOption" /></section>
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
/* 以下数值均按 1440x900 设计稿书写；中屏信息密度更低，图表数量/排布与大屏不同，
   而不是对大屏布局做等比例缩放 */
.medium-dashboard {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 16px;
  box-sizing: border-box;
  background: radial-gradient(circle at top, #0c1c33 0%, #060d1b 70%);
  color: #e6f1ff;
}
.medium-dashboard__header {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 2px;
}
.medium-dashboard__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-auto-rows: minmax(0, 1fr);
  gap: 14px;
  height: calc(100% - 64px);
}
.panel {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(64, 160, 255, 0.2);
  border-radius: 6px;
  padding: 12px;
}
.panel:first-child { grid-column: span 2; }
</style>
