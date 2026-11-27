<script setup lang="ts">
// 獎學金照片圖庫（原站為 3D 輪播，此處改為格狀瀏覽）
import images from '~~/content/data/scholarships.json';

interface GalleryImage {
  src: string;
}
</script>

<template>
  <div class="gallery-grid">
    <img v-for="(image, i) in (images as GalleryImage[])" :key="i" :src="image.src" alt="獎學金活動照片" loading="lazy">
  </div>
</template>
