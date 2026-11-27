<script setup lang="ts">
// 頁面大標：沿用原站 Spotlight 素材；無圖時以文字標題呈現
defineProps<{
  banner?: string
  title?: string
}>()
</script>

<template>
  <div class="page-banner">
    <div class="container">
      <img v-if="banner" :src="banner" :alt="title || ''">
      <h1 v-else-if="title">{{ title }}</h1>
    </div>
  </div>
</template>
