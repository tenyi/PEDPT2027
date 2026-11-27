<script setup lang="ts">
// 首頁輪播：沿用原站 CarouselBanner 素材，純 CSS 淡入切換
// slide.src 存的是「站點根相對路徑」，掛載前綴由 asset() 補上
import { asset } from '~/utils/paths'

interface Slide {
  src: string
  title: string
}

const props = defineProps<{
  slides: Slide[]
}>()

const index = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

// 自動輪播，切換頁面或卸載時清除計時器
function start() {
  stop()
  if (props.slides.length > 1) {
    timer = setInterval(() => {
      index.value = (index.value + 1) % props.slides.length
    }, 5000)
  }
}

function stop() {
  if (timer) {
    clearInterval(timer)
    timer = undefined
  }
}

onMounted(start)
onBeforeUnmount(stop)
</script>

<template>
  <section v-if="slides.length" class="hero">
    <div
      v-for="(slide, i) in slides"
      :key="slide.src"
      class="hero-slide"
      :class="{ 'is-active': i === index }"
    >
      <img :src="asset(slide.src)" :alt="slide.title">
      <div v-if="slide.title" class="hero-caption">{{ slide.title }}</div>
    </div>

    <div class="hero-dots">
      <button
        v-for="(slide, i) in slides"
        :key="`dot-${slide.src}`"
        type="button"
        :class="{ 'is-active': i === index }"
        :aria-label="`第 ${i + 1} 張：${slide.title}`"
        @click="index = i"
      />
    </div>
  </section>
</template>
