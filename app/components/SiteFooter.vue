<script setup lang="ts">
// 頁尾：中興社標誌、聯絡資訊與版權
import { asset } from '~/utils/paths';
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-inner">
        <img :src="asset('/img/modules-sinotechmenu-images-pedpt_logo-c07d6c.png')" alt="企劃推廣處">
        <div>
          <div>中興工程顧問社　企劃推廣處</div>
          <div>
            聯絡信箱：
            <a href="mailto:chilung@sinotech.org.tw">chilung@sinotech.org.tw</a>
            　分機 458
          </div>
        </div>
      </div>
      <div class="copyright">
        Copyright © 中興工程顧問社. All Rights Reserved.
      </div>
    </div>
  </footer>
</template>
