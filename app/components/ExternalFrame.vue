<script setup lang="ts">
// 外部既有系統（RDMIS 程式／叢書／論文查詢）：原樣嵌入 iframe
defineProps<{
  src: string
  height?: number
}>()
</script>

<template>
  <div>
    <iframe
      class="external-frame"
      :src="src"
      :height="height || 620"
      title="既有系統查詢"
      loading="lazy"
    />
    <p class="external-note">
      本頁資料由既有研發成果管理系統（RDMIS）或學習共享平臺提供，內容更新以該系統為準。
      若下方畫面未顯示，請
      <a :href="src" target="_blank" rel="noopener">直接開啟查詢系統</a>
      （該系統位於公司內網，需使用公司帳號登入）。
      另注意：該等系統回應含 <code>X-Frame-Options: SAMEORIGIN</code>，
      本站須與其同網域部署（<code>iisinc.sinotech.org.tw</code>）才會正常嵌入。
    </p>
  </div>
</template>
