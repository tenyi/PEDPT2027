<script setup lang="ts">
// 服務項目：彩色卡片分組，沿用原站各組的底色
import services from '~~/content/data/services.json'

interface ServiceLink {
  text: string
  href: string
}

interface ServiceGroup {
  title: string
  titleBg: string
  cardBg: string
  links: ServiceLink[]
}
</script>

<template>
  <div class="services-grid">
    <section
      v-for="group in (services as ServiceGroup[])"
      :key="group.title"
      class="service-card"
      :style="{ background: group.cardBg }"
    >
      <header :style="{ background: group.titleBg }">{{ group.title }}</header>
      <ul>
        <li v-for="link in group.links" :key="link.href + link.text">
          <a :href="link.href" target="_blank" rel="noopener">{{ link.text }}</a>
        </li>
      </ul>
    </section>
  </div>
</template>
