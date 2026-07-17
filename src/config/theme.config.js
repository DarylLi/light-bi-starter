import { theme } from "ant-design-vue";
import { palettes } from "./colors";

/**
 * antd v4 全局主题 token，按 mode ('dark' | 'light') 生成，和大屏既有的配色保持一致。
 * 分别以 darkAlgorithm / defaultAlgorithm 为基底自动推导 hover/active/disabled 等
 * 派生色，再覆盖品牌色和背景色，让 antd 组件 (Card/Table/Input/Button…) 和手写的
 * 大屏面板融为一套视觉语言，而不是"大屏底色 + antd 默认深色"两套风格拼接在一起。
 *
 * 颜色字面量统一来自 ./colors.js 的 palettes（唯一数据源），这里不再手写十六进制/rgba。
 * App.vue 用 computed(() => getAntdTheme(themeMode.value)) 消费，明暗切换时
 * <a-config-provider :theme> 会自动重新推导并热更新所有 antd 组件的 CSS-in-JS 样式。
 *
 * 注意: antd v4 的组件样式通过 CSS-in-JS 在运行时注入 <style> 标签，
 * 不会经过项目的 postcss-pxtorem 构建流程，因此这里的尺寸类 token (fontSize/
 * borderRadius/controlHeight 等) 是固定 px，不会随中屏/大屏切换的 rem 根字号缩放。
 * 这是预期行为——图表画布仍完全走 rem 自适应，antd 交互控件 (输入框/按钮/表格)
 * 保持可用的物理像素尺寸，不会在小分辨率下被压得过小。
 */
export function getAntdTheme(mode = "dark") {
  const { colors, rgb } = palettes[mode] ?? palettes.dark;

  return {
    algorithm: mode === "light" ? theme.defaultAlgorithm : theme.darkAlgorithm,
    token: {
      colorPrimary: colors.primary,
      colorInfo: colors.primary,
      colorBgBase: colors.bgBase,
      colorBgContainer: colors.bgContainer,
      colorBgElevated: colors.bgElevated,
      colorBgLayout: "transparent", // 大屏整体背景已由各 layout 的 radial-gradient 提供
      colorBorder: `rgba(${rgb.primary}, 0.32)`,
      colorBorderSecondary: `rgba(${rgb.primary}, 0.16)`,
      colorText: colors.text,
      colorTextSecondary: `rgba(${rgb.text}, 0.65)`,
      colorTextTertiary: `rgba(${rgb.text}, 0.45)`,
      borderRadius: 8,
      fontFamily: "-apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    },
  };
}
