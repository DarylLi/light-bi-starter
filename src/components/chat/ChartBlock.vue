<template>
  <div class="chart-block">
    <div v-if="pending" class="chart-block__pending">图表生成中…</div>
    <div v-else-if="error" class="chart-block__error">
      图表数据解析失败：{{ error }}
    </div>
    <BaseChart v-else :option="option" class="chart-block__chart" />
  </div>
</template>

<script setup>
import { computed } from "vue";
import BaseChart from "../charts/BaseChart.vue";

// AI 回复里的 ```chart / ```echarts 代码块：内容约定是一段可以直接喂给
// echarts.setOption 的 JSON (标准 ECharts option 结构)，这里解析后交给现成的
// BaseChart 渲染，颜色/主题自动跟随全局明暗模式 (BaseChart 内部已经处理)。
const props = defineProps({
  code: { type: String, required: true },
  pending: { type: Boolean, default: false },
});

const parsed = computed(() => {
  if (props.pending) return { option: null, error: "" };
  try {
    const option = JSON.parse(props.code);
    if (!option || typeof option !== "object") {
      throw new Error("图表数据必须是一个 JSON 对象");
    }
    return { option, error: "" };
  } catch (e) {
    return {
      option: null,
      error: e instanceof Error ? e.message : String(e),
    };
  }
});

const option = computed(() => parsed.value.option);
const error = computed(() => parsed.value.error);
</script>

<style scoped lang="scss">
.chart-block {
  margin: 8px 0;
  border-radius: 8px;
  @include glass-surface(0.02, 0.15);

  &__chart {
    height: 260px;
    padding: 8px;
  }
  &__pending,
  &__error {
    padding: 10px 12px;
    font-size: 12px;
  }
  &__pending {
    color: rgba(var(--bi-text-rgb), 0.45);
  }
  &__error {
    color: var(--bi-danger-text);
  }
}
</style>
