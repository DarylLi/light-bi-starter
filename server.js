import "dotenv/config";
import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";

/**
 * 精简版后端：只做一件事——把前端的对话请求转发给 DeepSeek 的 chat/completions
 * 接口，并以 SSE (text/event-stream) 的形式把增量内容流式转发回 ChatBox。
 *
 * 之前这里还接了 Langfuse (OpenTelemetry trace/span 上报) 和 MCP filesystem
 * 工具调用，两者都和"对接 DeepSeek API"这件事本身无关 (一个是可观测性平台，
 * 一个是另一套协议的工具调用)，已经整体移除，避免掺在一起。如果之后要重新加
 * 监控/工具调用，建议单独做一层中间件/插件，不要再揉进这个文件。
 */

const app = express();
const PORT = process.env.PORT || 3088;

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "";
const DEEPSEEK_BASE_URL = (
  process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com"
)
  .trim()
  .replace(/\/+$/, "");
const DEEPSEEK_MODEL = (process.env.DEEPSEEK_MODEL || "deepseek-chat").trim();

const SYSTEM_PROMPT =
  process.env.DEEPSEEK_SYSTEM_PROMPT ||
  "你是嵌入在 BI 大屏里的数据助手，帮助用户理解看板中的图表和数据。" +
    "需要展示代码时使用 ``` 代码块并标注语言；需要画流程图/时序图等图表时使用" +
    "```mermaid 代码块 (mermaid 语法)；需要展示可视化图表数据时使用 ```chart" +
    "代码块，内容是一段可以直接传给 ECharts setOption 的 JSON。";

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "DeepSeek 对话服务运行正常" });
});

// 把 DeepSeek 的 OpenAI 兼容 SSE 帧 (data: {"choices":[{"delta":{"content":"..."}}]})
// 转成本项目 useEventStream.js 约定的简化帧 (data: {"content":"..."})，
// 前端就不需要关心上游具体是哪家 API 的 SSE 格式。
function forwardDeepSeekStream(upstreamBody, res) {
  const reader = upstreamBody.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  function writeContent(text) {
    if (!text) return;
    res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
  }

  return (async () => {
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let lineEnd;
        while ((lineEnd = buffer.indexOf("\n")) !== -1) {
          const line = buffer.slice(0, lineEnd).trim();
          buffer = buffer.slice(lineEnd + 1);
          if (!line.startsWith("data:")) continue;

          const raw = line.slice(5).trim();
          if (!raw || raw === "[DONE]") continue;

          try {
            const chunk = JSON.parse(raw);
            const delta = chunk?.choices?.[0]?.delta?.content ?? "";
            writeContent(delta);
          } catch {
            /* 个别心跳/非 JSON 行，忽略 */
          }
        }
      }
    } finally {
      res.write("data: [DONE]\n\n");
      res.end();
    }
  })();
}

app.post("/api/chat/stream", async (req, res) => {
  const { message, conversationId } = req.body || {};

  if (!message || typeof message !== "string" || !message.trim()) {
    res.status(400).json({ error: "消息内容不能为空" });
    return;
  }
  if (!DEEPSEEK_API_KEY) {
    res.status(500).json({ error: "DEEPSEEK_API_KEY 未配置" });
    return;
  }

  const sessionId =
    typeof conversationId === "string" && conversationId.trim()
      ? conversationId.trim()
      : randomUUID();

  let upstream;
  try {
    upstream = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: message },
        ],
      }),
    });
  } catch (err) {
    console.error("请求 DeepSeek 失败:", err);
    res.status(502).json({ error: "无法连接 DeepSeek API" });
    return;
  }

  if (!upstream.ok || !upstream.body) {
    const errorText = await upstream.text().catch(() => "");
    console.error("DeepSeek API 错误:", upstream.status, errorText);
    res.status(upstream.status || 502).json({
      error: errorText || `DeepSeek API 错误: ${upstream.status}`,
    });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Session-Id", sessionId);
  res.flushHeaders?.();

  req.on("close", () => {
    // 客户端点了"停止"或断开连接：没有专门的 abort 信号可传给 upstream fetch，
    // 停止读取 upstream.body 的 reader 即可，底层连接会在 GC/超时后自然回收。
  });

  await forwardDeepSeekStream(upstream.body, res);
});

const server = app.listen(PORT, () => {
  console.log(`DeepSeek 对话服务运行在 http://localhost:${PORT}`);
  console.log("API 端点:");
  console.log("  GET  /api/health       - 健康检查");
  console.log("  POST /api/chat/stream  - 发送消息到 DeepSeek (SSE 流式返回)");
});

const shutdown = () => {
  server.close(() => process.exit(0));
};
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
