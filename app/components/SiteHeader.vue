<script setup lang="ts">
// 頁首：上方工具列 + Logo + 主導覽（行動裝置可展開）
import { NAV } from '~/utils/nav';
import { asset } from '~/utils/paths';

const open = ref(false);
const route = useRoute();

// 切換頁面時自動收起行動版選單
watch(() => route.path, () => {
  open.value = false;
});
</script>

<template>
  <div>
    <!-- <div class="topbar">
      <div class="container">
        <span>財團法人 中興工程顧問社</span>
        <span>企劃推廣處</span>
      </div>
    </div> -->

    <header class="site-header">
      <div class="container">
        <NuxtLink to="/" class="site-logo" aria-label="回首頁">
          <img :src="asset('/img/modules-sinotechmenu-images-pedpt_logo-c07d6c.png')" alt="企劃推廣處 PLAN">
        </NuxtLink>

        <button class="nav-toggle" type="button" :aria-expanded="open" aria-label="展開選單" @click="open = !open">
          ☰
        </button>

        <nav class="main-nav" :class="{ 'is-open': open }">
          <ul>
            <li v-for="item in NAV" :key="item.to">
              <!-- 僅作分類標題者不可點擊（避免進入只列出子頁的落地面板） -->
              <span v-if="item.disabled" class="nav-parent" aria-haspopup="true">{{ item.title }}</span>
              <NuxtLink v-else :to="item.to">{{ item.title }}</NuxtLink>
              <ul v-if="item.children" class="submenu">
                <li v-for="child in item.children" :key="child.to">
                  <NuxtLink :to="child.to">{{ child.title }}</NuxtLink>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  </div>
</template>
