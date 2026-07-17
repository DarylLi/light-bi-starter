<template>
  <div class="mermaid-block">
    <div v-if="pending" class="mermaid-block__pending">图表生成中…</div>
    <div v-else-if="error" class="mermaid-block__error">
      图表渲染失败：{{ error }}
    </div>
    <div v-else class="mermaid-block__canvas" ref="canvasRef"></div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import mermaid from "mermaid";
import { useThemeMode } from "../../composables/useThemeMode";

// AI 回复里的 ```mermaid 代码块最终落到这里渲染成 SVG 流程图/时序图/饼图等。
const props = defineProps({
  code: { type: String, required: true },
  pending: { type: Boolean, default: false },
});

const { themeMode } = useThemeMode();
const canvasRef = ref(null);
const error = ref("");
let renderSeed = 0;

async function render() {
  if (props.pending || !props.code.trim()) return;
  error.value = "";
  try {
    // mermaid 主题跟随全局明暗模式；每次渲染都重新 initialize 是官方推荐的做法，
    // 它内部不会重复注册监听，代价可以忽略。
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: themeMode.value === "dark" ? "dark" : "default",
    });
    const id = `mermaid-block-${Date.now()}-${renderSeed++}`;
    const { svg } = await mermaid.render(id, props.code);
    if (canvasRef.value) canvasRef.value.innerHTML = svg;
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  }
}

onMounted(render);
watch(() => props.code, render);
watch(() => props.pending, render);
watch(themeMode, render);
</script>

<style scoped lang="scss">
.mermaid-block {
  margin: 8px 0;
  border-radius: 8px;
  overflow: auto;
  @include glass-surface(0.02, 0.15);

  &__canvas {
    padding: 10px;
    display: flex;
    justify-content: center;

    :deep(svg) {
      max-width: 100%;
      height: auto;
    }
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
