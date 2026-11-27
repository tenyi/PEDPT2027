<script setup lang="ts">
// 活動影片：沿用原站作法直接嵌入 YouTube 播放器
import videos from '~~/content/data/videos.json';

interface VideoItem {
  id: string;
  title: string;
  embed: string;
}
</script>

<template>
  <div class="video-grid">
    <article v-for="video in (videos as VideoItem[])" :key="video.id" class="video-card">
      <div class="video-thumb">
        <iframe
          :src="video.embed"
          :title="video.title"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        />
      </div>
      <h3>{{ video.title }}</h3>
    </article>
  </div>
</template>
