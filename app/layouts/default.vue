<script setup lang="ts">
// 全站版面：頁首（Logo + 導覽）、主要內容、頁尾
</script>

<template>
  <div>
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
