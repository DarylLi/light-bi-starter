/**
 * 屏幕断点配置
 * ------------------------------------------------------------------
 * 每个断点对应一套独立设计稿(designWidth/designHeight)，用于:
 *  1. flexible.js 动态计算 html 根字号 (rem 基准)
 *  2. DashboardLayout.vue 的 CSS 媒体查询按同样的 1600px 阈值重排网格
 *     (响应式排布用的是 CSS `max-width: 1599.98px`，跟这里的 large.minWidth
 *      保持一致，两者含义相同、不要改一边不改另一边)
 *
 * baseFontSize: 与 postcss-pxtorem 的 rootValue 对应关系为
 *   rootValue = 该断点 designWidth / 10
 * 约定「所有 SFC 内的 px 一律按 large 断点(1920)设计稿书写」，
 * medium 断点通过 DashboardLayout.vue 里的媒体查询覆盖部分尺寸值 + 独立 designWidth
 * 实现「非等比例的信息密度变化」，而不是单纯的等比例缩放。
 */
export const SCREEN_BREAKPOINTS = [
  {
    name: 'large',
    minWidth: 1600,          // >=1600px 视为大屏 (如 1920/2560/3840 拼接屏)
    designWidth: 1920,
    designHeight: 1080,
    baseFontSize: 192,       // designWidth / 10，需与 postcss.config.js rootValue 一致
    minFontSize: 96,         // clamp 下限，避免超宽屏被拉得过大
    maxFontSize: 320,        // clamp 上限，避免小窗口被压得过小
  },
  {
    name: 'medium',
    minWidth: 0,             // < 1600px 视为中屏 (如单块 27/32 寸监视器、平板横屏)
    designWidth: 1440,
    designHeight: 900,
    baseFontSize: 144,       // designWidth / 10
    minFontSize: 72,
    maxFontSize: 200,
  },
];

/** 按 clientWidth 匹配当前断点，数组需保持按 minWidth 降序排列 */
export function matchBreakpoint(clientWidth) {
  return (
    SCREEN_BREAKPOINTS.find((bp) => clientWidth >= bp.minWidth) ||
    SCREEN_BREAKPOINTS[SCREEN_BREAKPOINTS.length - 1]
  );
}
