<template>
  <a-card
    class="chat-box"
    :class="{ 'chat-box--collapsed': collapsed }"
    :bordered="false"
    :head-style="headStyle"
    :body-style="bodyStyle"
  >
    <template #title>
      <div class="chat-box__header" @click="collapsed = !collapsed">
        <span class="chat-box__title">
          <RobotOutlined class="chat-box__title-icon" />
          数据助手
        </span>
        <a-badge
          class="chat-box__status"
          :status="connected ? 'processing' : 'default'"
          :text="connected ? '接收中' : '待命'"
        />
        <component
          :is="collapsed ? DownOutlined : UpOutlined"
          class="chat-box__toggle-icon"
        />
      </div>
    </template>

    <template v-if="!collapsed">
      <div class="chat-box__messages" ref="messagesEl">
        <div v-if="!messages.length" class="chat-box__empty">
          <RobotOutlined class="chat-box__empty-icon" />
          <p>你好，我是数据助手，向我提问看板中的数据吧</p>
        </div>
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="chat-box__msg"
          :class="`chat-box__msg--${msg.role}`"
        >
          <a-avatar class="chat-box__avatar" :size="26">
            <template #icon>
              <UserOutlined v-if="msg.role === 'user'" />
              <RobotOutlined v-else />
            </template>
          </a-avatar>
          <div
            class="chat-box__bubble"
            :class="{ 'chat-box__bubble--error': msg.error }"
          >
            <MessageContent
              v-if="msg.role === 'assistant'"
              :content="msg.content"
              :streaming="msg.streaming"
            />
            <template v-else>{{ msg.content }}</template>
          </div>
        </div>
      </div>

      <div class="chat-box__input-row">
        <a-input
          v-model:value="draft"
          class="chat-box__input"
          placeholder="询问看板数据…"
          :disabled="sending"
          @press-enter="handleSend"
        />
        <a-button v-if="sending" danger @click="handleStop">
          <template #icon><PauseCircleOutlined /></template>
          停止
        </a-button>
        <a-button
          v-else
          type="primary"
          :disabled="!draft.trim()"
          @click="handleSend"
        >
          <template #icon><SendOutlined /></template>
        </a-button>
      </div>
    </template>
  </a-card>
</template>

<script setup>
import { ref, reactive, nextTick } from "vue";
import {
  RobotOutlined,
  UserOutlined,
  SendOutlined,
  PauseCircleOutlined,
  UpOutlined,
  DownOutlined,
} from "@ant-design/icons-vue";
import { useEventStream } from "../../composables/useEventStream";
import MessageContent from "./MessageContent.vue";

const props = defineProps({
  // 后端约定返回标准 text/event-stream (SSE 帧: event: / data: / 空行分隔)，
  // 通过 POST { message } 发起。data 里既可以是纯文本增量，也可以是 JSON，
  // JSON 时依次尝试 content / delta / text 字段取增量文本。
  endpoint: { type: String, default: "/api/chat/stream" },
});

const collapsed = ref(false);
const draft = ref("");
const sending = ref(false);
const messages = ref([]);
const messagesEl = ref(null);

const { connected, start, stop } = useEventStream();

const headStyle = { padding: "0 14px", minHeight: "46px", cursor: "pointer" };
const bodyStyle = {
  padding: "0",
  display: "flex",
  flexDirection: "column",
  flex: "1",
  minHeight: "0",
};

let idSeed = 0;
const nextId = () => ++idSeed;

async function scrollToBottom() {
  await nextTick();
  if (messagesEl.value)
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight;
}

// 从一帧 SSE payload 里取出可展示的增量文本，兼容纯字符串 / 常见字段命名的 JSON 两种后端约定
function extractDelta(payload) {
  if (typeof payload === "string") return payload;
  if (payload && typeof payload === "object") {
    return payload.content ?? payload.delta ?? payload.text ?? "";
  }
  return "";
}

async function handleSend() {
  const text = draft.value.trim();
  if (!text || sending.value) return;

  messages.value.push({ id: nextId(), role: "user", content: text });
  draft.value = "";
  sending.value = true;
  scrollToBottom();

  // 用 reactive() 包一层再 push：messages.value 的嵌套响应式是"访问时才转换"的，
  // 直接 push 一个普通对象后，这里手里的 assistantMsg 仍是未代理的原始对象，
  // 后面 assistantMsg.content += ... 是绕开 Proxy 的 set 陷阱直接改原始对象，
  // 不会触发依赖更新——打字机效果失效、要等 onDone 才整段冒出来就是这个原因。
  // 提前 reactive() 一次，push 进去的和这里持有的就是同一个 Proxy，逐字追加才会实时触发渲染。
  const assistantMsg = reactive({
    id: nextId(),
    role: "assistant",
    content: "",
    streaming: true,
  });
  messages.value.push(assistantMsg);

  await start(props.endpoint, {
    body: { message: text },
    onMessage(payload, eventType) {
      if (eventType !== "message") return; // 具名事件 (如 error/done) 交给 onEvent 处理，避免重复拼接
      assistantMsg.content += extractDelta(payload);
      scrollToBottom();
    },
    onEvent(eventType, payload) {
      if (eventType === "error") {
        assistantMsg.error = true;
        assistantMsg.content += `\n[出错] ${extractDelta(payload) || "未知错误"}`;
      }
      // 预留: 后端也可以推送 event: chart-update / table-update 之类的事件，
      // 届时在这里 emit 出去，交给外层 Dashboard 更新对应面板即可。
    },
    onError(err) {
      assistantMsg.error = true;
      assistantMsg.content += `\n[连接失败] ${err.message}`;
    },
    onDone() {
      assistantMsg.streaming = false;
      sending.value = false;
      scrollToBottom();
    },
  });
}

function handleStop() {
  stop();
}
</script>

<style scoped lang="scss">
.chat-box {
  position: absolute;
  right: 24px;
  bottom: 24px;
  width: 420px;
  height: 560px;
  display: flex;
  flex-direction: column;
  background: rgba(var(--bi-chat-surface-rgb), 0.9);
  border: 1px solid rgba(var(--bi-primary-rgb), 0.35);
  border-radius: 10px;
  backdrop-filter: blur(8px);
  overflow: hidden;
  z-index: 50;
  box-shadow: 0 8px 24px rgba(var(--bi-shadow-rgb), 0.35);
  transition: height 0.2s ease;

  &--collapsed {
    height: 48px;
  }

  :deep(.ant-card-head) {
    border-bottom: 1px solid rgba(var(--bi-primary-rgb), 0.25);
    background: rgba(var(--bi-primary-rgb), 0.12);
  }

  &__header {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
  }
  &__title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
    font-size: 16px;
    letter-spacing: 1px;
    color: var(--bi-text);

    &-icon {
      color: var(--bi-primary);
    }
  }
  &__status {
    margin-right: auto;
    margin-left: 8px;

    :deep(.ant-badge-status-text) {
      color: rgba(var(--bi-text-rgb), 0.65);
      font-size: 12px;
    }
  }
  &__toggle-icon {
    color: rgba(var(--bi-text-rgb), 0.55);
    font-size: 12px;
  }

  &__messages {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  &__empty {
    flex: 1;
    @include flex-center(column);
    gap: 10px;
    text-align: center;
    padding: 0 24px;
    color: rgba(var(--bi-text-rgb), 0.4);

    &-icon {
      font-size: 28px;
      color: rgba(var(--bi-primary-rgb), 0.45);
    }
    p {
      margin: 0;
      font-size: 13px;
      line-height: 1.6;
    }
  }
  &__msg {
    display: flex;
    gap: 8px;
    align-items: flex-start;

    &--user {
      flex-direction: row-reverse;

      .chat-box__bubble {
        background: rgba(var(--bi-primary-rgb), 0.25);
        border-top-right-radius: 2px;
      }
    }
    &--assistant .chat-box__bubble {
      background: rgba(var(--bi-surface-rgb), 0.06);
      border-top-left-radius: 2px;
    }
  }
  &__avatar {
    flex-shrink: 0;
    background: rgba(var(--bi-primary-rgb), 0.2);
    color: var(--bi-primary);
  }
  &__bubble {
    max-width: 75%;
    padding: 8px 12px;
    border-radius: 8px;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-word;
    font-size: 13px;
    color: var(--bi-text);

    &--error {
      border: 1px solid rgba(var(--bi-danger-rgb), 0.5);
      color: var(--bi-danger-text);
    }
  }

  &__input-row {
    display: flex;
    gap: 8px;
    padding: 10px 12px;
    border-top: 1px solid rgba(var(--bi-primary-rgb), 0.2);
  }
  &__input {
    flex: 1;
  }
}
.chat-box__messages {
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: #2a2d35;
    border-radius: 2px;
  }
}
</style>
