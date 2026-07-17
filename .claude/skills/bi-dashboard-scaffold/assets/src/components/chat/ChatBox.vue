<template>
  <div class="chat-box" :class="{ 'chat-box--collapsed': collapsed }">
    <div class="chat-box__header" @click="collapsed = !collapsed">
      <span class="chat-box__title">数据助手</span>
      <span class="chat-box__toggle">{{ collapsed ? "展开" : "收起" }}</span>
    </div>

    <template v-if="!collapsed">
      <div class="chat-box__messages" ref="messagesEl">
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="chat-box__msg"
          :class="`chat-box__msg--${msg.role}`"
        >
          <div class="chat-box__bubble">
            {{ msg.content
            }}<span v-if="msg.streaming" class="chat-box__cursor">▌</span>
          </div>
        </div>
      </div>

      <form class="chat-box__input-row" @submit.prevent="handleSend">
        <input
          v-model="draft"
          class="chat-box__input"
          placeholder="询问看板数据…"
          :disabled="sending"
        />
        <button
          class="chat-box__send"
          type="submit"
          :disabled="sending || !draft.trim()"
        >
          发送
        </button>
      </form>
    </template>
  </div>
</template>

<script setup>
import { ref, nextTick } from "vue";

const props = defineProps({
  // SSE / fetch 流式接口地址，后端约定返回 text/event-stream，每个 chunk 为增量文本
  endpoint: { type: String, default: "/api/chat/stream" },
});

const collapsed = ref(false);
const draft = ref("");
const sending = ref(false);
const messages = ref([]);
const messagesEl = ref(null);

let idSeed = 0;
const nextId = () => ++idSeed;

async function scrollToBottom() {
  await nextTick();
  if (messagesEl.value)
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight;
}

async function handleSend() {
  const text = draft.value.trim();
  if (!text || sending.value) return;

  messages.value.push({ id: nextId(), role: "user", content: text });
  draft.value = "";
  sending.value = true;
  scrollToBottom();

  const assistantMsg = {
    id: nextId(),
    role: "assistant",
    content: "",
    streaming: true,
  };
  messages.value.push(assistantMsg);

  try {
    const res = await fetch(props.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });

    if (!res.body) throw new Error("接口不支持流式响应");

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      assistantMsg.content += decoder.decode(value, { stream: true });
      scrollToBottom();
    }
  } catch (err) {
    assistantMsg.content = `请求失败: ${err.message}`;
  } finally {
    assistantMsg.streaming = false;
    sending.value = false;
    scrollToBottom();
  }
}
</script>

<style scoped>
.chat-box {
  position: absolute;
  right: 24px;
  bottom: 24px;
  width: 360px;
  max-height: 480px;
  display: flex;
  flex-direction: column;
  background: rgba(10, 20, 38, 0.85);
  border: 1px solid rgba(64, 160, 255, 0.35);
  border-radius: 8px;
  backdrop-filter: blur(6px);
  color: #e6f1ff;
  font-size: 14px;
  overflow: hidden;
  z-index: 50;
}
.chat-box--collapsed {
  max-height: 44px;
}

.chat-box__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  cursor: pointer;
  background: rgba(64, 160, 255, 0.12);
  border-bottom: 1px solid rgba(64, 160, 255, 0.25);
}
.chat-box__title {
  font-weight: 600;
  letter-spacing: 1px;
}
.chat-box__toggle {
  font-size: 12px;
  opacity: 0.7;
}

.chat-box__messages {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.chat-box__msg {
  display: flex;
}
.chat-box__msg--user {
  justify-content: flex-end;
}
.chat-box__bubble {
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 6px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}
.chat-box__msg--user .chat-box__bubble {
  background: rgba(64, 160, 255, 0.25);
}
.chat-box__msg--assistant .chat-box__bubble {
  background: rgba(255, 255, 255, 0.06);
}
.chat-box__cursor {
  animation: blink 1s step-start infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}

.chat-box__input-row {
  display: flex;
  gap: 8px;
  padding: 10px 12px;
  border-top: 1px solid rgba(64, 160, 255, 0.2);
}
.chat-box__input {
  flex: 1;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(64, 160, 255, 0.3);
  border-radius: 4px;
  padding: 6px 10px;
  color: inherit;
  outline: none;
}
.chat-box__send {
  background: #40a0ff;
  border: none;
  border-radius: 4px;
  padding: 6px 14px;
  color: #05121f;
  font-weight: 600;
  cursor: pointer;
}
.chat-box__send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
