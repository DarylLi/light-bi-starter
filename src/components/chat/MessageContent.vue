<template>
  <div class="message-content" @click="handleClick">
    <template v-for="(seg, i) in segments" :key="i">
      <div
        v-if="seg.type === 'html'"
        class="message-content__html"
        v-html="seg.html"
      />
      <MermaidBlock
        v-else-if="seg.type === 'mermaid'"
        :code="seg.code"
        :pending="seg.pending"
      />
      <ChartBlock
        v-else-if="seg.type === 'chart'"
        :code="seg.code"
        :pending="seg.pending"
      />
    </template>
    <span v-if="streaming" class="message-content__cursor">▌</span>
  </div>
</template>

<script setup>
import { computed } from "vue";
import MermaidBlock from "./MermaidBlock.vue";
import ChartBlock from "./ChartBlock.vue";
import { renderMarkdownSegments } from "../../utils/markdown";

// 聊天气泡里富文本渲染的入口：把 DeepSeek 返回的 markdown 文本拆成
// [普通 HTML 片段 | mermaid 图表 | echarts 图表] 交替的片段列表渲染。
// 具体拆分规则见 utils/markdown.js 的 renderMarkdownSegments 注释。
const props = defineProps({
  content: { type: String, default: "" },
  streaming: { type: Boolean, default: false },
});

const segments = computed(() =>
  renderMarkdownSegments(props.content, props.streaming),
);

// 代码块复制按钮走事件委托：v-html 注入的节点不在 Vue 的事件系统里，
// 在外层容器上统一监听点击、按 data-copy 标记找到对应代码块即可，
// 不需要给每个代码块单独挂监听器 (内容还在流式重渲染，单独挂反而容易泄漏)。
function handleClick(event) {
  const copyBtn = event.target.closest("[data-copy]");
  if (!copyBtn) return;
  const codeEl = copyBtn.closest(".code-block")?.querySelector("code");
  if (!codeEl) return;

  navigator.clipboard
    .writeText(codeEl.textContent || "")
    .then(() => {
      const original = copyBtn.textContent;
      copyBtn.textContent = "已复制";
      copyBtn.classList.add("code-block__copy--done");
      setTimeout(() => {
        copyBtn.textContent = original;
        copyBtn.classList.remove("code-block__copy--done");
      }, 1500);
    })
    .catch(() => {});
}
</script>

<style scoped lang="scss">
.message-content {
  min-width: 0;

  &__cursor {
    display: inline-block;
    margin-left: 2px;
    animation: message-content-blink 1s step-start infinite;
  }

  // v-html 注入的内容拿不到 scoped 属性，这里全部用 :deep() 兜底排版，
  // 颜色仍然走 --bi-xxx CSS 变量，明暗切换不用额外处理。
  &__html {
    :deep(p) {
      margin: 0 0 8px;
      &:last-child {
        margin-bottom: 0;
      }
    }
    :deep(ul),
    :deep(ol) {
      margin: 0 0 8px;
      padding-left: 20px;
    }
    :deep(li) {
      margin: 2px 0;
    }
    :deep(h1),
    :deep(h2),
    :deep(h3),
    :deep(h4) {
      margin: 12px 0 6px;
      font-weight: 600;
      line-height: 1.4;
      &:first-child {
        margin-top: 0;
      }
    }
    :deep(h1) {
      font-size: 18px;
    }
    :deep(h2) {
      font-size: 16px;
    }
    :deep(h3),
    :deep(h4) {
      font-size: 14px;
    }
    :deep(a) {
      color: var(--bi-primary);
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    :deep(strong) {
      font-weight: 600;
    }
    :deep(blockquote) {
      margin: 8px 0;
      padding: 4px 12px;
      border-left: 3px solid rgba(var(--bi-primary-rgb), 0.4);
      color: rgba(var(--bi-text-rgb), 0.7);
    }
    :deep(hr) {
      margin: 10px 0;
      border: none;
      border-top: 1px solid rgba(var(--bi-primary-rgb), 0.2);
    }
    :deep(img) {
      max-width: 100%;
      border-radius: 6px;
      margin: 4px 0;
      display: block;
    }
    :deep(table) {
      margin: 8px 0;
      border-collapse: collapse;
      font-size: 12px;
      width: 100%;
    }
    :deep(th),
    :deep(td) {
      padding: 4px 8px;
      border: 1px solid rgba(var(--bi-primary-rgb), 0.2);
      text-align: left;
    }
    :deep(th) {
      background: rgba(var(--bi-primary-rgb), 0.12);
    }
    :deep(code) {
      font-family:
        "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
    }
    // 行内代码 (不是代码块里的 <code>，代码块的 code 外面套了 pre，选择器排除掉)
    :deep(p code),
    :deep(li code) {
      padding: 1px 5px;
      border-radius: 4px;
      font-size: 12px;
      background: rgba(var(--bi-primary-rgb), 0.14);
      color: var(--bi-primary);
    }

    :deep(.code-block) {
      margin: 8px 0;
      border-radius: 8px;
      overflow: hidden;
      background: var(--bi-code-bg);
      border: 1px solid var(--bi-code-border);
    }
    :deep(.code-block__header) {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 10px;
      font-size: 11px;
      color: rgba(var(--bi-text-rgb), 0.5);
      background: rgba(var(--bi-primary-rgb), 0.08);
      border-bottom: 1px solid var(--bi-code-border);
    }
    :deep(.code-block__copy) {
      cursor: pointer;
      user-select: none;
      &:hover {
        color: var(--bi-primary);
      }
    }
    :deep(.code-block__copy--done) {
      color: var(--bi-success);
    }
    :deep(pre.hljs) {
      margin: 0;
      padding: 10px 12px;
      overflow-x: auto;
      background: transparent;
      font-size: 12px;
      line-height: 1.6;
    }
  }
}

@keyframes message-content-blink {
  50% {
    opacity: 0;
  }
}
</style>
