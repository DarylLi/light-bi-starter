/**
 * 全局配色 token 唯一数据源，同时承载明/暗两套主题。
 * 之前 layouts/components 里到处散落着同一批十六进制色值/rgba 字面量 (#40a0ff、
 * rgba(64, 160, 255, *) 等)，改一个色需要全仓库搜索替换。现在统一收敛到这一个文件，
 * 其它地方一律引用 token，不再手写字面量。三类消费方：
 *
 *  1. antd 主题 token           -> theme.config.js 的 getAntdTheme(mode) 直接使用
 *  2. ECharts 自定义主题/mock 配置 -> echartsTheme.js / layouts/mockOptions.js 直接使用
 *  3. 手写 <style>（scoped CSS） -> installColorTokens(mode) 在切换主题时把对应模式的值
 *     注入为 document.documentElement 上的 CSS 自定义属性，组件里用 var(--bi-xxx) 消费，
 *     浏览器会自动重算样式，组件本身不需要感知主题切换
 *
 * 新增/调整颜色只需要改这一处；新增第三套主题也只需要在 palettes 里加一个 key。
 */

// 每个主题各自的 RGB 三元组（不带 rgba() 包裹），用于在不同透明度场景下拼
// `rgba(${rgb.primary}, 0.2)` 或 CSS 里的 `rgba(var(--bi-primary-rgb), 0.2)`，
// 避免为每一档透明度都单独定义一个 token。
const darkRgb = {
  primary: "64, 160, 255",
  text: "230, 241, 255",
  surface: "255, 255, 255", // 面板/气泡等叠加层 (rgba(surface, 0.03~0.06))
  danger: "255, 90, 90",
  shadow: "0, 0, 0",
  chatSurface: "10, 20, 38", // 聊天悬浮窗玻璃质感底色
  bgContainer: "13, 30, 54", // 与 colors.bgContainer (#0d1e36) 同值，供 rgba() 场景复用 (如 tooltip 底色)
  bgGradientBottom: "6, 13, 27", // 与 colors.bgGradientBottom (#060d1b) 同值，供 rgba() 场景复用 (如饼图描边)
};

const darkColors = {
  primary: "#40a0ff",
  success: "#40e0a0",
  warning: "#ffb454",
  danger: "#ff6b81",
  dangerText: "#ffb3b3",
  bgGradientTop: "#0c1c33",
  bgGradientBottom: "#060d1b",
  bgBase: "#0a1628",
  bgContainer: "#0d1e36",
  bgElevated: "#13284a",
  codeBg: "#0a1526", // 聊天气泡里代码块的底色，比气泡本身/bgContainer 再深一档，和普通文字分层
  text: "#e6f1ff",
  // ECharts 图表调色板：前四色复用品牌/语义色，后两色为图表专属扩展色
  chartPalette: [
    "#40a0ff",
    "#36e2c4",
    "#ffb454",
    "#ff6b81",
    "#a78bfa",
    "#5ad8a6",
  ],
};

const lightRgb = {
  primary: "26, 115, 232",
  text: "28, 43, 58",
  surface: "15, 23, 42", // 浅底上做叠加层用深色低透明度，而不是继续用白色 (白底叠白无效果)
  danger: "229, 72, 77",
  shadow: "15, 23, 42",
  chatSurface: "255, 255, 255",
  bgContainer: "255, 255, 255",
  bgGradientBottom: "219, 228, 240", // 与 colors.bgGradientBottom (#dbe4f0) 同值
};

const lightColors = {
  primary: "#1a73e8",
  success: "#1f9d55",
  warning: "#d48806",
  danger: "#e5484d",
  dangerText: "#c0323a",
  bgGradientTop: "#eef3fb",
  bgGradientBottom: "#dbe4f0",
  bgBase: "#ffffff",
  bgContainer: "#ffffff",
  bgElevated: "#ffffff",
  codeBg: "#f3f5f9",
  text: "#1c2b3a",
  chartPalette: [
    "#1a73e8",
    "#0ca678",
    "#f59f00",
    "#e5484d",
    "#7048e8",
    "#f06595",
  ],
};

/** 两套主题共享同一份结构 (colors 字段名一一对应)，方便任意一处按 mode 取值 */
export const palettes = {
  dark: { colors: darkColors, rgb: darkRgb },
  light: { colors: lightColors, rgb: lightRgb },
};

export const THEME_MODES = Object.keys(palettes); // ['dark', 'light']
export const DEFAULT_THEME_MODE = "dark";

function isValidMode(mode) {
  return Object.prototype.hasOwnProperty.call(palettes, mode);
}

/** 生成某个 mode 对应的 var(--bi-xxx) 表，key 即最终 CSS 变量名 */
function buildCssVars(mode) {
  const { colors, rgb } = palettes[mode];
  return {
    "--bi-primary": colors.primary,
    "--bi-primary-rgb": rgb.primary,
    "--bi-text": colors.text,
    "--bi-text-rgb": rgb.text,
    "--bi-surface-rgb": rgb.surface,
    "--bi-danger": colors.danger,
    "--bi-danger-text": colors.dangerText,
    "--bi-danger-rgb": rgb.danger,
    "--bi-success": colors.success,
    "--bi-warning": colors.warning,
    "--bi-shadow-rgb": rgb.shadow,
    "--bi-chat-surface-rgb": rgb.chatSurface,
    "--bi-bg-gradient-top": colors.bgGradientTop,
    "--bi-bg-gradient-bottom": colors.bgGradientBottom,
    "--bi-bg-base": colors.bgBase,
    "--bi-bg-container": colors.bgContainer,
    "--bi-bg-elevated": colors.bgElevated,
    "--bi-code-bg": colors.codeBg,
    "--bi-code-border": `rgba(${rgb.primary}, 0.18)`,
  };
}

/**
 * 把 mode 对应的一套 cssVars 注入到 :root（默认 document.documentElement），
 * 明暗切换时重新调用一次即可——CSS 变量是浏览器原生响应式的，各组件的 scoped
 * <style> 不需要重新渲染就会自动应用新值。同时打一个 data-theme 属性，
 * 留给个别无法用 CSS 变量表达的场景 (如 [data-theme="light"] 选择器) 使用。
 */
export function installColorTokens(
  mode = DEFAULT_THEME_MODE,
  target = document.documentElement,
) {
  const resolvedMode = isValidMode(mode) ? mode : DEFAULT_THEME_MODE;
  const cssVars = buildCssVars(resolvedMode);
  Object.entries(cssVars).forEach(([name, value]) => {
    target.style.setProperty(name, value);
  });
  target.setAttribute("data-theme", resolvedMode);
}
