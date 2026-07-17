import pxtorem from "postcss-pxtorem";

// rootValue 需要和 src/config/screen.config.js 的 large.baseFontSize (192 = 1920/10) 保持一致
export const pxtoremOptions = {
  rootValue: 192,
  propList: ["*"],
  unitPrecision: 5,
  selectorBlackList: [".norem"], // 类名包含 norem 的选择器不转换 (如第三方组件库样式)
  minPixelValue: 1,
  mediaQuery: false,
};

// 该默认导出仅供「不经过 vite.config.js」的场景使用 (如单独跑 postcss-cli、
// 某些编辑器插件做 postcss 语法校验)。vite dev/build 实际走的是
// vite.config.js 里基于 pxtoremOptions 派生的 inline 配置，并按
// VITE_DISABLE_POSTCSS 环境变量决定是否启用 —— vite 一旦检测到 inline
// 的 css.postcss 配置就不会再读取这份文件，两者不会重复生效。
export default {
  plugins: [pxtorem(pxtoremOptions)],
};
