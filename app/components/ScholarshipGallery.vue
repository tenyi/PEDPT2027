<script setup lang="ts">
// 獎學金照片圖庫（原站為 3D 輪播，此處改為格狀瀏覽）
// 圖片路徑存的是「站點根相對路徑」，掛載前綴由 asset() 補上
import images from '~~/content/data/scholarships.json';
import { asset } from '~/utils/paths';

interface GalleryImage {
  src: string;
}
</script>

<template>
  <div class="gallery-grid">
    <img v-for="(image, i) in (images as GalleryImage[])" :key="i" :src="asset(image.src)" alt="獎學金活動照片" loading="lazy">
  </div>
</template>
