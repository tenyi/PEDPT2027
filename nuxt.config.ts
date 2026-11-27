// 全站設定
export default defineNuxtConfig({
  modules: ['@nuxt/content'],
  devtools: { enabled: process.env.NODE_ENV === 'development' },
  compatibilityDate: '2024-04-03',

  css: ['~/assets/css/main.css'],

  app: {
    // 站點掛載於子路徑 /PEDPT2027/（本機測試與正式部署皆以此為根）
    baseURL: '/PEDPT2027/',
    head: {
      htmlAttrs: { lang: 'zh-Hant-TW' },
      title: '企劃推廣處',
      titleTemplate: '%s | 中興工程顧問社',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '中興工程顧問社 企劃推廣處 官方網站' },
      ],
      link: [{ rel: 'icon', type: 'image/png', href: '/PEDPT2027/favicon.ico' }],
    },
  },

  nitro: {
    // 靜態輸出：沿著站內連結自動產出所有頁面
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },
})
