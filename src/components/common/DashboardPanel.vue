<template>
  <a-card class="dashboard-panel" :bordered="false" :head-style="headStyle" :body-style="bodyStyle">
    <template v-if="title" #title>
      <span class="dashboard-panel__title">
        <component :is="icon" v-if="icon" class="dashboard-panel__icon" />
        {{ title }}
      </span>
    </template>
    <div class="dashboard-panel__content">
      <slot />
    </div>
  </a-card>
</template>

<script setup>
/**
 * 面板通用外壳：统一图表/表格面板的卡片外观 (标题栏 + icon + 玻璃质感边框)，
 * 内容区固定撑满剩余高度，交给具体的 BaseChart / DataTable 去 100% 填充。
 */
defineProps({
  title: { type: String, default: '' },
  icon: { type: [Object, Function], default: null },
});

const headStyle = {
  minHeight: '44px',
  padding: '0 16px',
  borderBottom: '1px solid rgba(var(--bi-primary-rgb), 0.15)',
};

const bodyStyle = {
  height: 'calc(100% - 44px)',
  padding: '12px 16px',
  display: 'flex',
  flexDirection: 'column',
};
</script>

<style scoped lang="scss">
.dashboard-panel {
  height: 100%;
  @include glass-surface;
  border-radius: 8px;
  overflow: hidden;

  &__title {
    @include flex-center;
    justify-content: flex-start;
    gap: 8px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.5px;
    color: var(--bi-text);
  }
  &__icon {
    color: var(--bi-primary);
    font-size: 16px;
  }
  &__content {
    flex: 1;
    min-height: 0;
    min-width: 0;
  }
}
</style>
