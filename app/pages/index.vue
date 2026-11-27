<script setup lang="ts">
// 首頁：還原舊站首頁樣貌——頁首導覽下方就是滿版輪播 Banner，內容區不再放額外卡片
import carousel from '~~/content/data/carousel.json';

useHead({
  title: 'PLAN 企劃推廣處',
  // 首頁取消 <main> 的上下留白，讓輪播緊貼頁首、滿版呈現（與舊站一致）
  bodyAttrs: { class: 'is-home' },
});

interface Slide {
  src: string
  title: string
}
</script>

<template>
  <div>
    <CarouselBanner :slides="carousel as Slide[]" />
  </div>
</template>
