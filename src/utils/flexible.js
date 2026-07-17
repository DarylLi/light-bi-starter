import { matchBreakpoint } from "../config/screen.config";

const docEl = document.documentElement;
let resizeTimer = null;

/**
 * 核心公式: fontSize = clientWidth / designWidth * baseFontSize
 * 等价于「以设计稿宽度为基准，将当前视口按比例映射到 rem 基准值」，
 * 配合 postcss-pxtorem(rootValue = designWidth/10) 使用时，
 * 组件里写的 px 会被自动换算为 rem，最终随根字号整体缩放。
 */
function setRemUnit() {
  const clientWidth = docEl.clientWidth || window.innerWidth;
  const bp = matchBreakpoint(clientWidth);
  let fontSize = (clientWidth / bp.designWidth) * bp.baseFontSize;
  fontSize = Math.min(Math.max(fontSize, bp.minFontSize), bp.maxFontSize);
  if (clientWidth >= 1920 || (clientWidth >= 1440 && clientWidth < 1920)) {
    docEl.style.fontSize = `${bp.baseFontSize}px`;
    return bp;
  }
  docEl.style.fontSize = `${fontSize}px`;
  // 供 CSS / JS 判断当前处于哪套设计稿，例如 [data-screen-mode="medium"] { ... }
  docEl.dataset.screenMode = bp.name;
  docEl.style.setProperty("--vh", `${window.innerHeight / bp.designHeight}px`);

  return bp;
}

export function initFlexible(onModeChange) {
  let lastMode = null;

  const update = () => {
    const bp = setRemUnit();
    if (onModeChange && bp.name !== lastMode) {
      lastMode = bp.name;
      onModeChange(bp);
    }
  };

  update();

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(update, 100); // 防抖，避免频繁触发 echarts resize
  });

  // 部分大屏系统会用浏览器/操作系统缩放，这里额外监听一次 orientationchange
  window.addEventListener("orientationchange", update);

  return update;
}
