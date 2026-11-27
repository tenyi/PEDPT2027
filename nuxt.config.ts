// 全站設定
// 站點掛載的子路徑集中於 site.config.json（全專案唯一設定處），改那裡即可切換整站路徑
import site from './site.config.json'

export default defineNuxtConfig({
  modules: ['@nuxt/content'],
  devtools: { enabled: process.env.NODE_ENV === 'development' },
  compatibilityDate: '2024-04-03',

  css: ['~/assets/css/main.css'],

  app: {
    // 站點掛載於子路徑（本機測試與正式部署皆以此為根）
    baseURL: `${site.base}/`,
    head: {
      htmlAttrs: { lang: 'zh-Hant-TW' },
      title: '企劃推廣處',
      titleTemplate: '%s | 中興工程顧問社',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '中興工程顧問社 企劃推廣處 官方網站' },
      ],
      link: [{ rel: 'icon', type: 'image/png', href: `${site.base}/favicon.ico` }],
    },
  },

  nitro: {
    // 靜態輸出：沿著站內連結自動產出所有頁面
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },

  hooks: {
    // 內容檔（Markdown）內的圖片與站內連結一律存「站點根相對路徑」（如 /img/xxx.png、/files/xxx.pdf），
    // 渲染前在此統一補上掛載前綴，避免內容檔與 site.config.json 綁死
    'content:file:afterParse': (ctx) => {
      const walk = (nodes: unknown) => {
        if (!Array.isArray(nodes)) return
        for (const node of nodes) {
          if (!node || typeof node !== 'object') continue
          const props = (node as { props?: Record<string, unknown> }).props
          const type = (node as { type?: string }).type
          if (props) {
            // MDC 節點：圖片為 image（路徑在 props.src）、連結為 link（路徑在 props.href）
            const key = type === 'image' ? 'src' : (type === 'link' ? 'href' : '')
            if (key) {
              const value = props[key]
              if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
                props[key] = `${site.base}${value}`
              }
            }
          }
          walk((node as { children?: unknown }).children)
        }
      }
      walk((ctx.file as { body?: unknown }).body)
    },
  },
})
