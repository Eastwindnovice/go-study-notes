import DefaultTheme from 'vitepress/theme'
import mediumZoom from 'medium-zoom'
import { onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vitepress'

// 可选：引入 medium-zoom 自带样式（新版有些版本自动带）
import 'medium-zoom/dist/style.css'

// 在 index.ts 里，或者放到自定义样式文件
// 把代码改成只在浏览器环境执行
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = `
    .medium-zoom-overlay { z-index: 9999; }
    .medium-zoom-image { z-index: 10000; }
  `
  document.head.appendChild(style)
}


export default {
  extends: DefaultTheme,
  setup() {
    const route = useRoute()

    const initZoom = () => {
      // .main 是 VitePress 文档主体区域；这里选中里面所有 img
      mediumZoom('.main img', {
        background: 'var(--vp-c-bg)', // 跟随站点明暗主题背景
        margin: 24
      })
    }

    onMounted(() => {
      initZoom()
    })

    // 关键：SPA 切换路由，页面换了之后重新绑定图片放大
    watch(
      () => route.path,
      () => nextTick(initZoom)
    )
  }
}
