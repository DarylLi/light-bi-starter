import * as echarts from 'echarts';
import { palettes } from './colors';

/**
 * 自定义 ECharts 主题，明暗各注册一份 ('bi-dark' / 'bi-light')，替换内置的 'dark' 主题
 * (偏灰、和大屏蓝色调不搭)。配色统一来自 ./colors.js 的 palettes（唯一数据源），和
 * theme.config.js 的 antd token 共用同一份基础色，保证图表和周边 antd 组件/面板边框
 * 视觉统一。在 main.js 里 import 一次即可全局注册两份 (registerTheme 是同步的全局
 * 副作用，只需保证先于任何 echarts.init 调用执行)；具体用哪一份由调用方在 init 时
 * 传入的主题名决定 (见 useECharts.js 里根据当前 themeMode 选择 'bi-dark'/'bi-light')。
 */
export const ECHARTS_THEME_NAMES = { dark: 'bi-dark', light: 'bi-light' };

function buildEchartsTheme(mode) {
  const { colors, rgb } = palettes[mode];
  return {
    color: colors.chartPalette,
    backgroundColor: 'transparent',
    textStyle: { color: colors.text },
    title: {
      textStyle: { color: colors.text },
      subtextStyle: { color: `rgba(${rgb.text}, 0.6)` },
    },
    legend: { textStyle: { color: `rgba(${rgb.text}, 0.75)` } },
    tooltip: {
      backgroundColor: `rgba(${rgb.bgContainer}, 0.92)`,
      borderColor: `rgba(${rgb.primary}, 0.35)`,
      borderWidth: 1,
      textStyle: { color: colors.text },
    },
    categoryAxis: {
      axisLine: { lineStyle: { color: `rgba(${rgb.primary}, 0.35)` } },
      axisTick: { lineStyle: { color: `rgba(${rgb.primary}, 0.35)` } },
      axisLabel: { color: `rgba(${rgb.text}, 0.65)` },
      splitLine: { lineStyle: { color: `rgba(${rgb.primary}, 0.08)` } },
    },
    valueAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: `rgba(${rgb.text}, 0.65)` },
      splitLine: { lineStyle: { color: `rgba(${rgb.primary}, 0.12)` } },
    },
    line: { symbol: 'circle', smooth: true },
    bar: { itemStyle: { borderRadius: [4, 4, 0, 0] } },
  };
}

echarts.registerTheme(ECHARTS_THEME_NAMES.dark, buildEchartsTheme('dark'));
echarts.registerTheme(ECHARTS_THEME_NAMES.light, buildEchartsTheme('light'));
