---
name: bi-dashboard-scaffold
description: Scaffold and integration guide for building Vue3 + Vite "BI 数据大屏" (data visualization dashboard / big-screen) projects with ECharts charts, an AI chat widget, and rem-based responsive design that switches between a large-screen (1920x1080) and medium-screen (1440x900) layout. Use this skill whenever the user wants to create, scaffold, integrate, or debug a Vue3 data dashboard / 数据大屏 / 可视化看板 / BI 看板 project, whenever they mention ECharts + Vue integration, rem/flexible responsive adaptation for large screens, postcss-pxtorem setup, multi-breakpoint dashboard layouts, or an AI chat box overlay with streaming (SSE/fetch) responses on a dashboard. Also use it when the user uploads or references a project resembling this scaffold (screen.config.js, flexible.js, useScreenAdapter, useECharts, BaseChart.vue, ChatBox.vue) and wants it explained, extended, or reused in another project.
---

# BI Dashboard Scaffold (Vue3 + Vite + ECharts)

A ready-made scaffold for Vue3 + Vite data-visualization dashboards ("BI 大屏"), covering:

1. **ECharts integration** via a reusable `BaseChart.vue` + `useECharts` composable.
2. **rem-based responsive scaling** (replaces `amfe-flexible`) driven by `postcss-pxtorem`.
3. **Two independent breakpoint layouts** (large screen vs. medium screen) that are *not* simple proportional scaling of each other — they are separate component trees with different grid density.
4. **An AI chat overlay** (`ChatBox.vue`) that streams responses from a backend endpoint via `fetch` + `ReadableStream`.

All source files live under `assets/` in this skill, mirroring the target project's `src/` layout. Copy them as-is into the user's project, then adapt.

## When to reach for each part

| User asks about... | Read / copy |
|---|---|
| "帮我做一个数据大屏 / BI dashboard scaffold" (new project) | Copy the whole `assets/` tree, follow **Full integration steps** below |
| ECharts chart won't resize / chart is blank | `assets/src/components/charts/BaseChart.vue` + `assets/src/composables/useECharts.js` |
| rem 适配 / 大屏在不同分辨率下变形 | `assets/src/utils/flexible.js` + `assets/src/config/screen.config.js` + `postcss.config.js` |
| 中屏和大屏怎么切换 / responsive breakpoints | `assets/src/composables/useScreenAdapter.js` + `assets/src/views/Dashboard.vue` |
| AI 聊天框 / streaming chat widget | `assets/src/components/chat/ChatBox.vue` |
| 新增一套断点(如超大屏拼接) | Edit `assets/src/config/screen.config.js`, add an entry to `SCREEN_BREAKPOINTS`, keep it sorted by `minWidth` descending |

## Full integration steps

1. Install dependencies in the target project:
   ```bash
   npm i echarts
   npm i -D postcss-pxtorem
   ```
2. Copy `assets/postcss.config.js` to the project root (Vite reads it automatically).
3. Copy these directories/files from `assets/src/` into the project's `src/`:
   `config/`, `utils/flexible.js`, `composables/`, `components/charts/`, `components/chat/`, `layouts/`, `views/Dashboard.vue`, `styles/reset.css`.
4. In `main.js`, import the reset stylesheet once: `import './styles/reset.css'`.
   The rem-adapter (`flexible.js`) initializes itself inside `useScreenAdapter`'s `onMounted` — don't call it again manually. If the app has multiple dashboard pages, call `useScreenAdapter()` once at the outermost layout/root component to avoid attaching duplicate `resize` listeners.
5. Point a route at `views/Dashboard.vue`, or copy its pattern: it calls `useScreenAdapter()` to get `isLarge`/`isMedium` and conditionally renders `LargeDashboard.vue` or `MediumDashboard.vue`.

## Design principles to preserve when extending

- **Author all pixel values against the 1920x1080 (large) design draft.** `postcss-pxtorem`'s `rootValue` is fixed to the large breakpoint's `baseFontSize` (192 = 1920/10). Everything scales from that root font size at runtime.
- **Medium and large are separate components, not a CSS zoom.** `LargeDashboard.vue` and `MediumDashboard.vue` can have different chart counts, grid spans, and information density (e.g., large = 4-grid + 1 tall/wide panel; medium = 2-column compact grid). When adding a new dashboard variant, create a new layout component rather than trying to make one layout serve both breakpoints.
- **Exception — tiled/matrix screens:** if the real use case is "the exact same big-screen content, proportionally filling different physical screen sizes" (e.g. a spliced video-wall), drop the `medium` breakpoint entirely and keep a single design draft; this reduces the setup to classic `flexible.js` proportional scaling.
- **`BaseChart.vue` auto-resizes via `ResizeObserver`**, which also fires when the rem root font size changes on breakpoint switch — no manual resize wiring needed when adding new charts. Just pass an ECharts `option` object as a prop.
- **`ChatBox.vue` defaults to plain chunked-text streaming** (`res.body.getReader()` + `TextDecoder`), POSTing `{ message }` to `endpoint` (default `/api/chat/stream`). If the real backend uses standard `text/event-stream` framing (`data: ` prefix + `\n\n` separators), add a parsing layer inside `handleSend` that splits on `data: ` and `JSON.parse`s each chunk before appending to `assistantMsg.content`.

## Adding a new breakpoint (example: ultra-wide spliced screen)

Edit `assets/src/config/screen.config.js` (or the copy in the target project):

```js
export const SCREEN_BREAKPOINTS = [
  { name: 'xlarge', minWidth: 3200, designWidth: 3840, designHeight: 1080, baseFontSize: 384, minFontSize: 200, maxFontSize: 480 },
  { name: 'large',  minWidth: 1600, designWidth: 1920, designHeight: 1080, baseFontSize: 192, minFontSize: 96,  maxFontSize: 320 },
  { name: 'medium', minWidth: 0,    designWidth: 1440, designHeight: 900,  baseFontSize: 144, minFontSize: 72,  maxFontSize: 200 },
];
```
Keep entries sorted by `minWidth` descending (`matchBreakpoint` returns the first match). Then add a corresponding `XLargeDashboard.vue` layout and branch on it in `useScreenAdapter`'s consumer (`Dashboard.vue`).

## Full file reference

See `assets/` for the complete, copy-pasteable source tree:
```
assets/
├── postcss.config.js
└── src/
    ├── config/screen.config.js
    ├── utils/flexible.js
    ├── composables/{useScreenAdapter.js, useECharts.js}
    ├── components/{charts/BaseChart.vue, chat/ChatBox.vue}
    ├── layouts/{LargeDashboard.vue, MediumDashboard.vue, mockOptions.js}
    ├── views/Dashboard.vue
    └── styles/reset.css
```
