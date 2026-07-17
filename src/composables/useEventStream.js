import { ref } from 'vue';

/**
 * 通用 SSE (text/event-stream) 消费封装，基于 fetch + ReadableStream 手动解析帧。
 * ------------------------------------------------------------------
 * 为什么不用原生 EventSource: EventSource 只支持 GET、不能带自定义 header/body，
 * agent 对话通常需要 POST { message, sessionId... }，所以这里用 fetch 自己按 SSE 规范
 * (WHATWG living standard) 解析: 帧以空行 `\n\n` 分隔，帧内允许 `event:` / `data:` / `id:` /
 * `retry:` 字段，`data:` 可多行，`:` 开头的整行是注释需忽略。
 *
 * 通用性: 这不是 ChatBox 专用的东西 —— 后续大屏「实时数据推送」(指标/表格增量更新)
 * 如果后端也走同一套 text/event-stream 协议，可以复用这个 composable，
 * 只是换一个 url 和 onEvent 里的处理逻辑 (例如 event: metric-update)。
 *
 * 用法:
 *   const { connected, start, stop } = useEventStream();
 *   start('/api/chat/stream', {
 *     body: { message },
 *     onMessage(payload, eventType) { ... },   // 每一帧都会触发 (eventType 默认 'message')
 *     onEvent(eventType, payload) { ... },      // 仅非 'message' 的具名事件触发，便于按类型分流
 *     onDone() { ... },
 *     onError(err) { ... },
 *   });
 *   stop(); // 手动中断 (如用户点击"停止生成")
 */
export function useEventStream() {
  const connected = ref(false);
  let controller = null;

  function parseFrame(rawFrame, { onMessage, onEvent }) {
    let eventType = 'message';
    const dataLines = [];

    for (const line of rawFrame.split('\n')) {
      if (!line || line.startsWith(':')) continue; // 空行/注释行
      if (line.startsWith('event:')) eventType = line.slice(6).trim();
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
    }

    if (!dataLines.length) return;
    const raw = dataLines.join('\n');
    if (raw === '[DONE]') return; // 常见的 OpenAI 风格结束标记，交给 onDone 收尾即可，不再派发

    let payload = raw;
    try {
      payload = JSON.parse(raw); // 后端约定返回 JSON 时自动解析，否则原样作为字符串传递
    } catch {
      /* 纯文本帧 */
    }

    onMessage && onMessage(payload, eventType);
    if (eventType !== 'message') onEvent && onEvent(eventType, payload);
  }

  async function start(
    url,
    { method = 'POST', headers = {}, body, onMessage, onEvent, onError, onDone } = {}
  ) {
    controller = new AbortController();
    connected.value = true;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`SSE 请求失败: HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let frameEnd;
        while ((frameEnd = buffer.indexOf('\n\n')) !== -1) {
          const rawFrame = buffer.slice(0, frameEnd);
          buffer = buffer.slice(frameEnd + 2);
          parseFrame(rawFrame, { onMessage, onEvent });
        }
      }

      if (buffer.trim()) parseFrame(buffer, { onMessage, onEvent }); // 兜底：末尾未以空行结束的半帧
    } catch (err) {
      if (err.name !== 'AbortError') onError && onError(err);
    } finally {
      connected.value = false;
      onDone && onDone();
    }
  }

  function stop() {
    controller && controller.abort();
  }

  return { connected, start, stop };
}
