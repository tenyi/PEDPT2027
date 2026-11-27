<script setup lang="ts">
// 內容頁：依 frontmatter 的 component 決定版面配置
const route = useRoute()

const { data: page } = await useAsyncData(`page-${route.path}`, () => {
  return queryCollection('content').path(route.path).first()
})

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

// 分類頁需要子頁標題，因此一次取回全部頁面建立對照
const { data: allPages } = await useAsyncData('all-pages', () => {
  return queryCollection('content').all()
})

const childCards = computed(() => {
  const slugs = (page.value?.children ?? []) as string[]
  return slugs.map(slug => {
    // 內容集合的路徑即為 /<slug>，取其標題顯示於子頁卡片
    const found = allPages.value?.find(p => p.path === `/${slug}`)
    return { title: found?.title ?? slug, to: `/${slug}` }
  })
})

const layout = computed(() => (page.value?.component as string | undefined) ?? 'default')

// 頁面標題取自內容 frontmatter
useHead({ title: page.value?.title ?? '' })
</script>

<template>
  <div>
    <PageBanner :banner="page?.banner" :title="page?.title" />

    <div class="container">
      <div class="card">
        <!-- 服務項目：彩色卡片 -->
        <ServicesGrid v-if="layout === 'services'" />

        <!-- 活動影片 -->
        <VideoGallery v-else-if="layout === 'videos'" />

        <!-- 外部法規 -->
        <RegulationsTable v-else-if="layout === 'regulations'" />

        <!-- 專利列表（資料來自既有專利 OpenData API，於建置時抓取） -->
        <div v-else-if="layout === 'patents'" class="content-block">
          <ContentRenderer :value="page!" />
          <PatentsTable />
        </div>

        <!-- 既有研發成果系統（RDMIS）與學習共享平臺等外部系統 -->
        <ExternalFrame
          v-else-if="layout === 'iframe'"
          :src="page!.iframe!"
          :height="page!.height"
        />

        <!-- 分類頁：列出子頁 -->
        <ChildPageGrid v-else-if="layout === 'children'" :children="childCards" />

        <!-- 獎學金：內文 + 照片圖庫 -->
        <div v-else-if="layout === 'scholarships'" class="content-block">
          <ContentRenderer :value="page!" />
          <ScholarshipGallery />
        </div>

        <!-- 一般內容頁 -->
        <div v-else class="content-block">
          <ContentRenderer :value="page!" />
        </div>
      </div>
    </div>
  </div>
</template>
