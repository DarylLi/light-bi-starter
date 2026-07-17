<template>
  <div class="data-table">
    <a-table
      :columns="antColumns"
      :data-source="rows"
      :pagination="false"
      :scroll="{ y: '100%' }"
      size="small"
      row-key="id"
      class="data-table__inner"
    >
      <template #bodyCell="{ column, text }">
        <a-tag
          v-if="column.dataIndex === 'status'"
          :color="statusColor(text)"
          >{{ text }}</a-tag
        >
        <span
          v-else-if="column.dataIndex === 'trend'"
          :class="trendClass(text)"
          >{{ text }}</span
        >
      </template>
    </a-table>
  </div>
</template>

<script setup>
import { computed } from "vue";

/**
 * 通用表格面板：基于 antd Table 重写，columns = [{ key, title, width? }]，
 * rows = 与 key 对应的普通对象数组，用法与之前的手写版保持一致，
 * 外层 (mockOptions.js / event-stream 增量更新) 不需要改动调用方式。
 * status/trend 两列做了轻量的语义化渲染 (状态用 Tag 上色、环比用红绿区分涨跌)，
 * 这是 mock 数据里约定的列名，接入真实接口后按需增删。
 */
const props = defineProps({
  title: { type: String, default: "" },
  columns: { type: Array, required: true },
  rows: { type: Array, default: () => [] },
});

const antColumns = computed(() =>
  props.columns.map((col) => ({
    title: col.title,
    dataIndex: col.key,
    key: col.key,
    ellipsis: true,
  })),
);

function statusColor(status) {
  if (status === "告警") return "error";
  if (status === "关注") return "warning";
  return "success";
}

function trendClass(trend) {
  return String(trend).trim().startsWith("-")
    ? "data-table__trend--down"
    : "data-table__trend--up";
}
</script>

<style scoped lang="scss">
.data-table {
  width: 100%;
  height: 100%;

  &__trend {
    &--up {
      color: var(--bi-success);
    }
    &--down {
      color: var(--bi-danger);
    }
  }
}
</style>

<style lang="scss">
/* antd Table 的表头/表体默认背景是纯色块，这里改成透明并接管边框，
   让表格融进面板的半透明玻璃质感背景里，而不是在 Card 内再叠一层色块。
   这个块没加 scoped：目标是 antd 渲染出来的 .ant-table-* 节点，本来就要穿透组件边界。 */
.data-table__inner {
  .ant-table,
  .ant-table-container,
  .ant-table-cell {
    background: transparent !important;
  }
  .ant-table-thead > tr > th {
    background: rgba(var(--bi-primary-rgb), 0.12) !important;
    border-bottom: 1px solid rgba(var(--bi-primary-rgb), 0.25) !important;
    font-size: 14px;
  }
  .ant-table-tbody > tr > td {
    border-bottom: 1px solid rgba(var(--bi-primary-rgb), 0.08) !important;
  }
  .ant-table-tbody > tr:hover > td {
    background: rgba(var(--bi-primary-rgb), 0.1) !important;
  }
}
.ant-table-body {
  overflow-y: auto !important;
}
</style>
