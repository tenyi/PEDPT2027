// Nuxt Content 內容設定：Markdown 頁面集合（.md）與 JSON 資料集合（.json）
import { defineContentConfig, defineCollection, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    // 站內頁面：以 Markdown 撰寫，frontmatter 描述選單與版面配置
    content: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: z.object({
        // 選單顯示名稱
        title: z.string(),
        // 選單排序（越小越前面）
        order: z.number().default(100),
        // 版面配置：home / children / services / iframe / videos / regulations / patents / scholarships
        component: z.string().optional(),
        // 頁面大標圖（沿用原站 Spotlight 素材）
        banner: z.string().optional(),
        // 分類頁所屬子頁清單（路由）
        children: z.array(z.string()).optional(),
        // 需嵌入的外部系統網址（RDMIS 既有系統）
        iframe: z.string().optional(),
        // iframe 高度
        height: z.number().optional(),
      }),
    }),
    // 結構化資料（輪播、服務卡片、法規、影片…）
    data: defineCollection({
      type: 'data',
      source: '**/*.json',
    }),
  },
})
