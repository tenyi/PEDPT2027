<script setup lang="ts">
// 服務項目：彩色卡片分組，沿用原站各組的底色
// 連結存「站點根相對路徑」（如 /files/xxx.pdf）時由 link() 補上掛載前綴
import services from '~~/content/data/services.json'
import { link } from '~/utils/paths'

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
        <li v-for="item in group.links" :key="item.href + item.text">
          <a :href="link(item.href)" target="_blank" rel="noopener">{{ item.text }}</a>
        </li>
      </ul>
    </section>
  </div>
</template>
