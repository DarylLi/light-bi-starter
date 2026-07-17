import { marked } from "marked";
import DOMPurify from "dompurify";
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import css from "highlight.js/lib/languages/css";
import xml from "highlight.js/lib/languages/xml";
import sql from "highlight.js/lib/languages/sql";
import yaml from "highlight.js/lib/languages/yaml";
import java from "highlight.js/lib/languages/java";
import cpp from "highlight.js/lib/languages/cpp";
import go from "highlight.js/lib/languages/go";
import rust from "highlight.js/lib/languages/rust";
import php from "highlight.js/lib/languages/php";

// 只按需注册常见语言，避免把 highlight.js 全量语言包 (几百种) 都打进 bundle。
// AI 回复里出现新语言且没注册到时，会自动退化成不高亮的纯文本代码块 (见下面 renderer.code)，
// 不会报错，只是没有配色。
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("js", javascript);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("ts", typescript);
hljs.registerLanguage("python", python);
hljs.registerLanguage("py", python);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("sh", bash);
hljs.registerLanguage("shell", bash);
hljs.registerLanguage("json", json);
hljs.registerLanguage("css", css);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("html", xml);
hljs.registerLanguage("vue", xml);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("yml", yaml);
hljs.registerLanguage("java", java);
hljs.registerLanguage("cpp", cpp);
hljs.registerLanguage("c", cpp);
hljs.registerLanguage("go", go);
hljs.registerLanguage("rust", rust);
hljs.registerLanguage("rs", rust);
hljs.registerLanguage("php", php);

// 这两类 fenced code block 不当普通代码处理，而是拆出来单独交给 Vue 组件渲染：
// ```mermaid  -> MermaidBlock.vue 画流程图/时序图等
// ```chart / ```echarts -> ChartBlock.vue 把 JSON 解析成 ECharts option 渲染真图表
// 分工原因见 renderMarkdownSegments 的注释。
export const SPECIAL_CODE_LANGS = {
  mermaid: "mermaid",
  chart: "chart",
  echarts: "chart",
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const renderer = new marked.Renderer();
renderer.code = ({ text, lang }) => {
  const langKey = String(lang || "")
    .trim()
    .toLowerCase()
    .split(/\s+/)[0];
  const knownLang = langKey && hljs.getLanguage(langKey) ? langKey : null;
  const highlighted = knownLang
    ? hljs.highlight(text, { language: knownLang }).value
    : escapeHtml(text);
  const label = langKey || "text";
  // 复制按钮不预存代码文本：点击时直接从渲染出来的 <code> 节点取 textContent 即可，
  // 天然和高亮结果保持一致 (HTML 实体也会被自动解码回原字符)，不用额外编码/转义一份。
  return (
    `<div class="code-block">` +
    `<div class="code-block__header">` +
    `<span class="code-block__lang">${escapeHtml(label)}</span>` +
    `<span class="code-block__copy" data-copy>复制</span>` +
    `</div>` +
    `<pre class="hljs"><code class="hljs language-${escapeHtml(label)}">${highlighted}</code></pre>` +
    `</div>`
  );
};

marked.use({ renderer, gfm: true, breaks: true });

// AI 回复是不可信内容，marked 输出的 HTML 必须经过净化再用 v-html 注入，防止其中夹带
// script/onerror 之类的 XSS payload。data-copy 是复制按钮要用的自定义属性，需要放行；
// target/rel 用来把 markdown 链接强制变成安全的新标签页打开。
const PURIFY_CONFIG = { ADD_ATTR: ["target", "rel", "data-copy"] };

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});

function sanitize(html) {
  return DOMPurify.sanitize(html, PURIFY_CONFIG);
}

/**
 * 把一段 markdown 拆成一串按原始顺序排列的片段：
 *   { type: 'html', html }              — 普通 markdown (含高亮代码块)，直接 v-html 渲染
 *   { type: 'mermaid' | 'chart', code, pending } — 交给对应 Vue 组件渲染
 *
 * 为什么不能整段直接 marked.parse() 完事：mermaid/echarts 代码块的内容不是给人看的代码，
 * 是给图表引擎吃的数据，需要真正的 Vue 组件 (MermaidBlock/ChartBlock) 去 mount/渲染，
 * 没法用一段静态 HTML 字符串表达，所以先用 marked.lexer 拿到 token 列表，按类型分组，
 * 相邻的"普通" token 合并成一个 html 分段 (减少 v-for 里的 DOM 节点数量)，特殊 token 单独成段。
 *
 * isStreaming + 最后一个 token 恰好是特殊代码块时标记 pending=true：流式输出时这个代码块
 * 大概率还没收全 (JSON 没闭合 / mermaid 语句写了一半)，组件会显示"生成中"占位而不是
 * 每收到一个新字符就闪一次解析失败的错误提示。
 */
export function renderMarkdownSegments(content, isStreaming = false) {
  const tokens = marked.lexer(content || "");
  const segments = [];
  let htmlGroup = [];

  const flushGroup = () => {
    if (!htmlGroup.length) return;
    segments.push({ type: "html", html: sanitize(marked.parser(htmlGroup)) });
    htmlGroup = [];
  };

  tokens.forEach((token, index) => {
    const key =
      token.type === "code"
        ? SPECIAL_CODE_LANGS[String(token.lang || "").trim().toLowerCase()]
        : undefined;
    if (key) {
      flushGroup();
      segments.push({
        type: key,
        code: token.text,
        pending: isStreaming && index === tokens.length - 1,
      });
    } else {
      htmlGroup.push(token);
    }
  });
  flushGroup();

  return segments;
}
