# BI Agent

Vue 3 + Vite 的 BI 数据大屏 / 中屏看板，内置基于 DeepSeek 的对话式数据助手 (ChatBox)，
支持亮/暗双主题、大屏/中屏响应式布局，以及 markdown / 代码高亮 / mermaid 图 / ECharts
图表等富文本消息渲染。

## 技术栈

- [Vue 3](https://vuejs.org/) (`<script setup>`) + [Vite](https://vitejs.dev/)
- [ant-design-vue v4](https://antdv.com/) — UI 组件库，主题走 CSS-in-JS token
- [ECharts](https://echarts.apache.org/) — 图表，明暗主题跟随全局切换
- [Express](https://expressjs.com/) — 极简后端 (`server.js`)，只做一件事：把 ChatBox 的
  对话请求转发给 [DeepSeek](https://platform.deepseek.com/) 的 `chat/completions` 接口，
  并以 SSE 流式转发回前端
- `marked` + `highlight.js` + `dompurify` + `mermaid` — ChatBox 消息里的富文本渲染 (代码块/
  语法高亮/复制按钮、mermaid 流程图、图片、表格等)，AI 生成的 HTML 一律经 DOMPurify 净化
  后再用 `v-html` 注入，防 XSS
- `postcss-pxtorem` + 自研 `flexible.js` — 大屏 px→rem 自适应

## 快速开始

```bash
npm install

# 编辑 .env，至少填写 DEEPSEEK_API_KEY 才能跑通对话功能
# (server.js 用 dotenv/config 读取，只认根目录下的 .env，不会读 .env.local；
#  VITE_ 前缀的变量则是 Vite 自己读取，.env / .env.local 都认)
```

需要**同时**起两个进程：

```bash
npm run dev      # 前端 Vite dev server，默认 http://localhost:5173 (端口被占用会自动 +1)
npm run server   # 后端 DeepSeek 对话代理，默认 http://localhost:3088
```

`vite.config.js` 里配置了 `/api` 反向代理到 `http://localhost:3088`，前端代码里始终用相对路径
`fetch('/api/chat/stream')`，本地开发由 Vite 转发，生产环境需要由部署时的反向代理 (nginx 等)
做同样的转发。只跑 `npm run dev` 不启动 `npm run server` 的话，看板本身 (图表/表格/主题切换)
可以正常使用，但 ChatBox 对话会报错。

## 环境变量

根目录 `.env` 中配置 `DEEPSEEK_*`/`PORT` (由 `server.js` 顶部的 `dotenv/config` 读取，只认
`.env`，不会读 `.env.local`)；`VITE_` 前缀的变量由 Vite 自己读取，`.env`/`.env.local` 都认，
本地覆盖建议放 `.env.local` (已在 `.gitignore` 里，不会被提交)。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | DeepSeek API Key，去 <https://platform.deepseek.com> 申请，**必填**才能跑通 `/api/chat/stream` | 无 |
| `DEEPSEEK_BASE_URL` | 如需换成其它 OpenAI 兼容网关，改这个即可 | `https://api.deepseek.com` |
| `DEEPSEEK_MODEL` | 对话模型 | `deepseek-chat` |
| `DEEPSEEK_SYSTEM_PROMPT` | 系统提示词，控制 AI 何时输出代码块/mermaid 图/chart 图表 | 见 `server.js` |
| `PORT` | 后端监听端口 (改了要同步改 `vite.config.js` 里的代理目标) | `3088` |
| `VITE_API_PROXY_TARGET` | 覆盖 Vite dev server 代理 `/api` 的目标地址 | `http://localhost:3088` |
| `VITE_DISABLE_POSTCSS` | 设为 `true` 时关闭 px→rem 自适应转换 (调试用) | 关闭 (即启用转换) |

## 可用脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动前端 Vite dev server |
| `npm run server` | 启动后端 DeepSeek 对话代理 (`server.js`) |
| `npm run build` | 构建生产包到 `dist/` |
| `npm run preview` | 本地预览生产构建产物 |

## 项目结构

```
server.js                  # 后端：DeepSeek 对话流式代理 (POST /api/chat/stream, GET /api/health)
src/
  views/Dashboard.vue       # 页面入口，挂载响应式看板布局
  layouts/
    DashboardLayout.vue     # 看板整体布局：大屏/中屏共用一套面板，用 CSS Grid + 媒体查询响应式重排
    mockOptions.js           # 演示用图表/表格 mock 数据
  components/
    common/                 # DashboardPanel (面板外壳)、ThemeToggle (明暗切换)
    charts/BaseChart.vue     # ECharts 封装，随主题/容器尺寸自适应
    table/DataTable.vue      # antd Table 封装
    chat/                    # ChatBox 及其富文本渲染子组件
      ChatBox.vue             # 对话框外壳，SSE 流式接收 + 消息列表
      MessageContent.vue       # 把一条消息拆成 [markdown 片段 | mermaid | chart] 交替渲染
      MermaidBlock.vue         # AI 回复里的 ```mermaid 代码块 → 流程图/时序图
      ChartBlock.vue           # AI 回复里的 ```chart/```echarts 代码块 → 真实 ECharts 图表
  composables/
    useEventStream.js        # 通用 SSE (text/event-stream) 消费封装，基于 fetch + ReadableStream
    useThemeMode.js           # 明暗主题状态 + CSS 变量注入
    useScreenAdapter.js        # 屏幕断点检测，驱动 flexible.js 的 rem 自适应
    useECharts.js              # ECharts 实例生命周期/resize 封装
  config/
    colors.js / theme.config.js  # 明暗主题色板、CSS 变量、antd token
    echartsTheme.js               # 注册 ECharts 明暗主题
    screen.config.js               # 屏幕断点 (large ≥1600px / medium <1600px) 与设计稿基准
  utils/
    flexible.js               # px→rem 核心：动态设置 html 根字号
    markdown.js                # ChatBox 消息渲染管线：marked 解析 + 代码高亮 + DOMPurify 净化
```

## 功能说明

### 响应式看板布局

`DashboardLayout.vue` 是单一实现：全部面板 (访问趋势/品类分布/占比分析/核心指标明细/趋势总览)
始终渲染，通过 CSS Grid 的 `grid-template-areas` 在 `max-width: 1599.98px` 媒体查询下重新排布
(4 列 2 行 → 2 列 4 行)，断点阈值与 `screen.config.js` 里的 `large.minWidth` 保持一致。
`flexible.js` 会在同一断点动态切换 html 根字号 (192px / 144px)，配合 `postcss-pxtorem`
把组件里写的 px 值统一按 1920×1080 设计稿书写，运行时自动缩放。

### 明暗主题

`useThemeMode.js` 维护当前主题模式，通过 CSS 自定义属性 (`--bi-xxx`) 驱动全站配色，antd 组件
额外走 `theme.config.js` 里的 CSS-in-JS token，ECharts 图表走 `echartsTheme.js` 注册的
`bi-dark`/`bi-light` 主题，三者随 `ThemeToggle` 切换同步更新。

### ChatBox 富文本渲染

后端 `server.js` 把 DeepSeek 的流式增量转发给前端后，`MessageContent.vue` 按 `utils/markdown.js`
的解析规则把消息拆成多段依次渲染：

- 普通 markdown (标题/列表/表格/图片/链接等) → 净化后 `v-html` 注入
- 代码块 → `highlight.js` 语法高亮 + 一键复制按钮
- ` ```mermaid ` 代码块 → `MermaidBlock.vue` 渲染成流程图/时序图等
- ` ```chart ` / ` ```echarts ` 代码块 (内容为 ECharts option 的 JSON) → `ChartBlock.vue`
  渲染成真实可交互图表

流式输出过程中，若消息以未收全的 mermaid/chart 代码块结尾，会展示"生成中"占位，避免每收到一个
新字符就闪一次解析失败的错误提示。

## IDE 推荐配置

[VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar)
(禁用 Vetur)。更多说明参考 [Vue 官方 IDE 支持文档](https://vuejs.org/guide/scaling-up/tooling.html#ide-support)。
