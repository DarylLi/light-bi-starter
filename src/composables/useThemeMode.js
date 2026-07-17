import { ref, watch } from "vue";
import { installColorTokens, THEME_MODES, DEFAULT_THEME_MODE } from "../config/colors";

/**
 * 明暗主题的全局单例状态。模块级 ref 而不是每次调用 useThemeMode() 都 new 一个，
 * 这样任意组件里调用都共享同一个主题状态 (Vue 3 组合式函数的常见单例写法)。
 */
const STORAGE_KEY = "bi-theme-mode";

function readInitialMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEME_MODES.includes(saved) ? saved : DEFAULT_THEME_MODE;
  } catch {
    // 隐私模式/禁用 storage 等场景下 localStorage 可能抛错，静默降级为默认主题
    return DEFAULT_THEME_MODE;
  }
}

const themeMode = ref(readInitialMode());

// 模块加载即应用一次 (main.js import 本文件时触发)，保证首帧就是正确的主题，
// 不会先渲染默认主题再"闪一下"切到用户之前选的主题。
installColorTokens(themeMode.value);

watch(themeMode, (mode) => {
  installColorTokens(mode);
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // 同上，存储失败不影响当前会话内的主题切换
  }
});

export function useThemeMode() {
  function setThemeMode(mode) {
    if (THEME_MODES.includes(mode)) themeMode.value = mode;
  }
  function toggleTheme() {
    themeMode.value = themeMode.value === "dark" ? "light" : "dark";
  }
  return { themeMode, setThemeMode, toggleTheme };
}
