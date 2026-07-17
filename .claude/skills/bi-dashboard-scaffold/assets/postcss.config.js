export default {
  plugins: {
    'postcss-pxtorem': {
      rootValue: 192, // 1920(大屏设计稿宽) / 10，与 screen.config.js 的 large.baseFontSize 保持一致
      propList: ['*'],
      unitPrecision: 5,
      selectorBlackList: ['.norem'], // 类名包含 norem 的选择器不转换 (如第三方组件库样式)
      minPixelValue: 1,
      mediaQuery: false,
    },
  },
};
