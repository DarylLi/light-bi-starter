import { createApp } from 'vue';
import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/reset.css';
import './styles/reset.css';
import './styles/highlight.css'; // 聊天消息里代码块的语法高亮配色，v-html 注入内容不在组件 scoped 样式内，需全局引入
import './composables/useThemeMode'; // 全局主题单例：模块加载即读取上次选择并注入 CSS 变量，需先于任何组件渲染执行
import './config/echartsTheme'; // 注册 ECharts 明/暗两套主题，需先于任何图表 mount 执行
import App from './App.vue';

// 全局注册 antd 组件 (a-table / a-card / a-input… kebab-case 标签)，
// 避免在每个用到的 SFC 里手动 import 单个组件；antd v4 组件样式走 CSS-in-JS
// 运行时注入，全量注册不会像 v3 时代那样需要额外引入每个组件的样式文件。
createApp(App).use(Antd).mount('#app');
