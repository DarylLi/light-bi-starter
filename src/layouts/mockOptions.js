// 演示用 mock 数据，接入真实接口时替换为接口返回的数据组装逻辑。
// 配色/文字颜色绝大部分交给 src/config/echartsTheme.js 里注册的 'bi-dark'/'bi-light'
// 主题 (随 ECharts 实例的 theme 参数自动生效)，这里只描述图表结构本身 (grid/图形形态)。
// 少数图形样式 (渐变面积色、饼图描边) ECharts 主题机制覆盖不到，只能在 series 里
// 直接写颜色，因此这两个改成按 mode 生成的工厂函数，从 colors.js 取对应主题的 rgb
// token 拼接，明暗切换时由调用方 (DashboardLayout) 重新生成 option。
import { palettes } from '../config/colors';

export function buildLineOption(mode = 'dark') {
  const { rgb } = palettes[mode] ?? palettes.dark;
  return {
    grid: { left: 8, right: 16, top: 32, bottom: 28, containLabel: true },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', boundaryGap: false, data: ['一', '二', '三', '四', '五', '六', '日'] },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 3 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: `rgba(${rgb.primary}, 0.35)` },
              { offset: 1, color: `rgba(${rgb.primary}, 0)` },
            ],
          },
        },
        data: [120, 132, 101, 134, 90, 230, 210],
      },
    ],
  };
}

export const barOption = {
  grid: { left: 8, right: 16, top: 24, bottom: 28, containLabel: true },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  xAxis: { type: 'category', data: ['A', 'B', 'C', 'D', 'E'] },
  yAxis: { type: 'value' },
  series: [
    {
      type: 'bar',
      barWidth: '46%',
      itemStyle: { borderRadius: [6, 6, 0, 0] },
      data: [80, 52, 91, 44, 63],
    },
  ],
};

export function buildPieOption(mode = 'dark') {
  const { rgb } = palettes[mode] ?? palettes.dark;
  return {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', right: 4, top: 'middle', itemWidth: 10, itemHeight: 10 },
    series: [
      {
        type: 'pie',
        radius: ['42%', '70%'],
        center: ['38%', '50%'],
        avoidLabelOverlap: true,
        // 描边色对齐卡片底色 (bgContainer)，让扇区之间的分隔线融进面板背景，而不是
        // 写死一个深色描边——那样明亮主题下饼图会被一圈黑边"糊住"。
        itemStyle: { borderColor: `rgba(${rgb.bgContainer}, 0.9)`, borderWidth: 2 },
        label: { formatter: '{d}%' },
        data: [
          { value: 35, name: '类目A' },
          { value: 25, name: '类目B' },
          { value: 20, name: '类目C' },
          { value: 20, name: '类目D' },
        ],
      },
    ],
  };
}

// 表格面板 mock：columns 描述表头 (对应 antd Table 的 dataIndex)，rows 为明细数据
export const tableColumns = [
  { key: 'name', title: '指标名称' },
  { key: 'value', title: '当前值' },
  { key: 'trend', title: '环比' },
  { key: 'status', title: '状态' },
];

export const tableRows = [
  { id: 1, name: '访问量', value: '128,430', trend: '+4.2%', status: '正常' },
  { id: 2, name: '转化率', value: '3.8%', trend: '-0.6%', status: '关注' },
  { id: 3, name: '客单价', value: '¥256', trend: '+1.1%', status: '正常' },
  { id: 4, name: '库存周转', value: '12.4 天', trend: '+0.3%', status: '正常' },
  { id: 5, name: '异常订单', value: '17', trend: '+9.0%', status: '告警' },
];
