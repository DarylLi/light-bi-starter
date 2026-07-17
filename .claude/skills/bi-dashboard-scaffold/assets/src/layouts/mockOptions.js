// 演示用 mock 数据，接入真实接口时替换为接口返回的 option 数据组装逻辑
export const lineOption = {
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['一', '二', '三', '四', '五', '六', '日'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', smooth: true, data: [120, 132, 101, 134, 90, 230, 210] }],
};

export const barOption = {
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['A', 'B', 'C', 'D', 'E'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [80, 52, 91, 44, 63] }],
};

export const pieOption = {
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      data: [
        { value: 35, name: '类目A' },
        { value: 25, name: '类目B' },
        { value: 20, name: '类目C' },
        { value: 20, name: '类目D' },
      ],
    },
  ],
};
