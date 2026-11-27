<script setup lang="ts">
// 活動影片：以共用 3D 輪播呈現，僅中間當前焦點載入 YouTube iframe，兩側顯示縮圖
import videos from '~~/content/data/videos.json';

interface VideoItem {
  id: string;
  title: string;
  embed: string;
}
</script>

<template>
  <Carousel3D
    :items="videos as VideoItem[]"
    label="活動影片 3D 輪播"
    :item-key="(video) => video.id"
  >
    <template #default="{ item: video, isActive }">
      <article class="video-card">
        <div class="video-thumb">
          <iframe
            v-if="isActive"
            :src="video.embed"
            :title="video.title"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          />
          <template v-else>
            <img
              :src="`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`"
              :alt="video.title"
              loading="lazy"
            >
            <span class="video-play-badge" aria-hidden="true" />
          </template>
        </div>
        <h3>{{ video.title }}</h3>
      </article>
    </template>
  </Carousel3D>
</template>
