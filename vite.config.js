import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import postcssConfig from "./postcss.config.js";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // 大屏的 rem 适配依赖 postcss-pxtorem 把组件里写的 px 转换成 rem
  // (见 postcss.config.js + src/utils/flexible.js)，默认开启。
  // 如需整体关闭 (例如把本项目当组件/子应用嵌入宿主页面、或调试时想直接看原始 px)，
  // 在 .env / .env.local 里设置 VITE_DISABLE_POSTCSS=true 即可，无需改动本文件。
  const disablePostcss = env.VITE_DISABLE_POSTCSS === "true";

  return {
    plugins: [vue()],
    // /api 转发到后端 server.js (npm run server，默认监听 3088)：
    // 前端始终用相对路径 fetch('/api/chat/stream')，本地开发时由 vite dev server 转发，
    // 生产环境则由部署时的反向代理 (nginx 等) 做同样的转发，业务代码不用关心后端地址。
    server: {
      proxy: {
        "/api": {
          target: process.env.VITE_API_PROXY_TARGET || "http://localhost:3088",
          changeOrigin: true,
        },
      },
    },
    css: {
      // 注意: vite 的 resolvePostcssConfig 只有当 css.postcss 是一个「对象」时才会采用它；
      // 传 false/undefined 都会被当作"未配置"，转而在项目根目录自动搜索 postcss.config.js
      // 并照常应用 —— 这正是之前 `postcss: false` 没能真正禁用转换的原因。
      // 所以这里禁用时必须显式传一个 plugins 为空数组的对象，而不是 false。
      postcss: disablePostcss ? { plugins: [] } : postcssConfig,
      preprocessorOptions: {
        // 组件里写 <style lang="scss"> 即可用；Vite 内置支持 scss，只要装了 sass 包
        // (devDependencies 里已加)，不需要额外插件。这里再把 src/styles/_mixins.scss
        // 自动注入到每个 scss 文件开头，组件里不用手动 @use 就能直接用 flex-center 等 mixin。
        // 颜色不放在 scss 变量里——明暗主题是运行时切 CSS 自定义属性 (var(--bi-xxx))
        // 实现的 (见 src/config/colors.js)，scss 变量编译期就定死了，切主题时改不了它。
        scss: {
          additionalData: `@use "mixins" as *;\n`,
          loadPaths: [path.resolve(process.cwd(), "src/styles")],
        },
      },
    },
  };
});
