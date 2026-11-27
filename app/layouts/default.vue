<script setup lang="ts">
// 全站版面：頁首（Logo + 導覽）、主要內容
// 依 2026-11-27 指示，全站不顯示頁尾（與舊站一致，舊站頁尾區塊本來就是空的）
</script>

<template>
  <div>
    <SiteHeader />
    <main>
      <slot />
    </main>
  </div>
</template>
