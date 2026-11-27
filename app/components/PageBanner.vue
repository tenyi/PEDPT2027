<script setup lang="ts">
// 頁面大標：沿用原站 Spotlight 素材；無圖時以文字標題呈現
// banner 存的是「站點根相對路徑」（如 /img/xxx.png），掛載前綴由 asset() 補上
import { asset } from '~/utils/paths'

defineProps<{
  banner?: string
  title?: string
}>()
</script>

<template>
  <div class="page-banner">
    <div class="container">
      <img v-if="banner" :src="asset(banner)" :alt="title || ''">
      <h1 v-else-if="title">{{ title }}</h1>
    </div>
  </div>
</template>
