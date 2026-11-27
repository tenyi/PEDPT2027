<script setup lang="ts">
// 首頁：輪播 + 三大分類快速入口
import carousel from '~~/content/data/carousel.json';

useHead({ title: 'PLAN 企劃推廣處' });

interface Slide {
  src: string
  title: string
}

// 首頁顯示的四個主要入口
const quickLinks = [
  { title: '業務執掌', to: '/about', desc: '歷史沿革、部門執掌、組織架構' },
  { title: '服務項目', to: '/services', desc: '研究案申請、計畫管理、研發成果、人才培育等' },
  { title: '統計資訊', to: '/statistics', desc: '資訊環境、專利、程式、叢書、論文' },
  { title: '人才培育', to: '/training', desc: '活動影片、學習共享平台、獎學金' },
]
</script>

<template>
  <div>
    <CarouselBanner :slides="carousel as Slide[]" />

    <div class="container">
      <div class="card" style="margin-top: 22px;">
        <h2 style="margin-top: 0;">快速入口</h2>
        <div class="quick-grid">
          <NuxtLink v-for="item in quickLinks" :key="item.to" :to="item.to" class="quick-card">
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
