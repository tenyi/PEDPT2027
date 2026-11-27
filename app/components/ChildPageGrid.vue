<script setup lang="ts">
// 分類頁（業務執掌／統計資訊／人才培育）：列出所屬子頁
const props = defineProps<{
  children: { title: string; to: string }[]
}>()
</script>

<template>
  <div class="child-grid">
    <NuxtLink v-for="child in props.children" :key="child.to" :to="child.to" class="child-card">
      <strong>{{ child.title }}</strong>
      <span>前往檢視 ›</span>
    </NuxtLink>
  </div>
</template>
