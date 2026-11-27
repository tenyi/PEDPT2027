<script setup lang="ts">
// 獎學金照片圖庫：以共用 3D 輪播呈現（還原原站 3D 輪播效果）
// 圖片路徑存的是「站點根相對路徑」，掛載前綴由 asset() 補上
import images from '~~/content/data/scholarships.json';
import { asset } from '~/utils/paths';

interface GalleryImage {
  src: string;
}
</script>

<template>
  <Carousel3D
    :items="images as GalleryImage[]"
    label="獎學金活動照片 3D 輪播"
    :item-key="(image) => image.src"
  >
    <template #default="{ item: image, index }">
      <div class="scholarship-slide">
        <img :src="asset(image.src)" :alt="`獎學金活動照片 ${index + 1}`" loading="lazy">
      </div>
    </template>
  </Carousel3D>
</template>
