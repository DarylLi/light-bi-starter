<template>
  <div class="dashboard">
    <header class="dashboard__header">
      <span class="dashboard__title">BI Agent</span>
      <ThemeToggle class="dashboard__theme-toggle" />
    </header>

    <div class="dashboard__grid">
      <DashboardPanel
        class="panel panel--trend"
        title="访问趋势"
        :icon="LineChartOutlined"
      >
        <BaseChart :option="lineOption" />
      </DashboardPanel>
      <DashboardPanel class="panel panel--bar" title="品类分布" :icon="BarChartOutlined">
        <BaseChart :option="barOption" />
      </DashboardPanel>
      <DashboardPanel class="panel panel--pie" title="占比分析" :icon="PieChartOutlined">
        <BaseChart :option="pieOption" />
      </DashboardPanel>
      <DashboardPanel
        class="panel panel--table"
        title="核心指标明细"
        :icon="TableOutlined"
      >
        <DataTable :columns="tableColumns" :rows="tableRows" />
      </DashboardPanel>
      <DashboardPanel
        class="panel panel--overview"
        title="趋势总览"
        :icon="LineChartOutlined"
      >
        <BaseChart :option="lineOption" />
      </DashboardPanel>
    </div>

    <ChatBox />
  </div>
</template>

<script setup>
import { computed } from "vue";
import {
  LineChartOutlined,
  BarChartOutlined,
  PieChartOutlined,
  TableOutlined,
} from "@ant-design/icons-vue";
import BaseChart from "../components/charts/BaseChart.vue";
import DataTable from "../components/table/DataTable.vue";
import ChatBox from "../components/chat/ChatBox.vue";
import DashboardPanel from "../components/common/DashboardPanel.vue";
import ThemeToggle from "../components/common/ThemeToggle.vue";
import { useThemeMode } from "../composables/useThemeMode";
import {
  buildLineOption,
  barOption,
  buildPieOption,
  tableColumns,
  tableRows,
} from "./mockOptions";

// 原来的 Large/MediumDashboard.vue 是两份内容/结构几乎相同、只有网格排布和少数尺寸
// 不同的组件，靠 useScreenAdapter 的 isLarge 在 views/Dashboard.vue 里 v-if/v-else 切换。
// 这里合并成一份：同一套面板 (5 块，任何屏宽都不丢数据)，通过 CSS Grid
// grid-template-areas 按媒体查询重新排布，断点阈值取自 screen.config.js 的
// large.minWidth (1600px)，媒体查询之外没有任何 JS 分支，真正做到「响应式」而不是两套实现。
//
// lineOption/pieOption 里各有一处 ECharts 主题机制覆盖不到的手写颜色 (渐变面积色/
// 饼图描边)，随全局主题模式重新生成；barOption/tableColumns/tableRows 不含颜色字面量，
// 保持静态即可。
const { themeMode } = useThemeMode();
const lineOption = computed(() => buildLineOption(themeMode.value));
const pieOption = computed(() => buildPieOption(themeMode.value));
</script>

<style scoped lang="scss">
/* px 数值统一按 1920x1080 设计稿书写 (postcss-pxtorem rootValue 与之对应)，
   下面 max-width: 1599.98px 断点里的覆盖值抄自原 MediumDashboard.vue 的 1440x900 设计稿——
   两者都会经过同一套 rem 换算，运行时根据 flexible.js 设的 html 根字号缩放，
   和合并前两个独立组件的渲染结果保持一致，只是现在同一个组件内用媒体查询表达。 */
.dashboard {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 24px;
  box-sizing: border-box;
  background: radial-gradient(
    circle at top,
    var(--bi-bg-gradient-top) 0%,
    var(--bi-bg-gradient-bottom) 70%
  );
  color: var(--bi-text);

  &__header {
    position: relative;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 4px;
  }
  &__title {
    /* header 用绝对居中的标题 + 右侧悬浮的切换按钮，而不是三栏 flex，
       这样标题始终精确居中，不会因为右侧按钮宽度把它挤偏 */
  }
  &__theme-toggle {
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
  }
  &__grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "trend bar pie table"
      "trend overview overview table";
    gap: 20px;
    height: calc(100% - 88px);
  }
}
.panel {
  min-height: 0;
  min-width: 0;

  // grid-area 名字本身不随断点变化，变的是下面媒体查询里 grid-template-areas
  // 把这些名字排布在网格的哪个位置——面板数量、内容永远是同一份。
  &--trend {
    grid-area: trend;
  }
  &--bar {
    grid-area: bar;
  }
  &--pie {
    grid-area: pie;
  }
  &--table {
    grid-area: table;
  }
  &--overview {
    grid-area: overview;
  }
}

// < 1600px (screen.config.js 里 large 断点的 minWidth)：对应原 MediumDashboard.vue，
// 中屏信息密度更低，用更紧凑的 2 列网格重新排布同一批面板，而不是删减面板/另起一份组件。
@media (max-width: 1599.98px) {
  .dashboard {
    padding: 16px;

    &__header {
      height: 48px;
      letter-spacing: 2px;
    }
    &__grid {
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(4, minmax(0, 1fr));
      grid-template-areas:
        "trend trend"
        "bar pie"
        "table table"
        "overview overview";
      gap: 14px;
      height: calc(100% - 64px);
    }
  }
}
</style>
