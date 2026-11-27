<script setup lang="ts" generic="T">
// 共用 3D 旋轉木馬輪播元件（取代原站 jquery.carousel-3d）
// 中間為主焦點卡片，兩側依序呈 3D 透視縮放排列，支援按鈕、點擊側邊、鍵盤與觸控滑動切換

const props = withDefaults(defineProps<{
  items: T[]
  label?: string
  itemKey?: (item: T, index: number) => string | number
}>(), {
  label: '3D 輪播',
})

const activeIndex = ref(0)

// 當資料長度變動時確保索引不越界
watch(() => props.items.length, (len) => {
  if (len === 0) {
    activeIndex.value = 0
  } else if (activeIndex.value >= len) {
    activeIndex.value = len - 1
  }
})

/** 計算項目相對於當前焦點的循環偏移量（負數在左、正數在右、0 為正中） */
function offsetOf(index: number): number {
  const total = props.items.length
  if (total <= 1) return 0
  let diff = (index - activeIndex.value + total) % total
  if (diff > total / 2) diff -= total
  return diff
}

function prev() {
  const total = props.items.length
  if (total <= 1) return
  activeIndex.value = (activeIndex.value - 1 + total) % total
}

function next() {
  const total = props.items.length
  if (total <= 1) return
  activeIndex.value = (activeIndex.value + 1) % total
}

function goTo(index: number) {
  if (index >= 0 && index < props.items.length) {
    activeIndex.value = index
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    prev()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    next()
  }
}

let touchStartX = 0
function onTouchStart(event: TouchEvent) {
  touchStartX = event.changedTouches[0]?.clientX ?? 0
}

function onTouchEnd(event: TouchEvent) {
  const touchEndX = event.changedTouches[0]?.clientX ?? 0
  const delta = touchEndX - touchStartX
  if (Math.abs(delta) < 40) return
  if (delta > 0) prev()
  else next()
}
</script>

<template>
  <section
    v-if="items.length"
    class="carousel3d"
    :aria-label="label"
    tabindex="0"
    @keydown="onKeydown"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <div class="carousel3d-stage">
      <div
        v-for="(item, i) in items"
        :key="itemKey ? itemKey(item, i) : i"
        class="carousel3d-item"
        :class="{ 'is-active': i === activeIndex }"
        :data-offset="Math.abs(offsetOf(i)) <= 2 ? offsetOf(i) : undefined"
        :data-hidden="Math.abs(offsetOf(i)) > 2 ? 'true' : undefined"
        :aria-hidden="i !== activeIndex"
      >
        <slot
          :item="item"
          :index="i"
          :is-active="i === activeIndex"
          :offset="offsetOf(i)"
        />
        <!-- 非當前焦點卡片覆蓋透明點擊層，點擊直接旋轉切換至正中，避免誤觸內部元素 -->
        <button
          v-if="i !== activeIndex"
          type="button"
          class="carousel3d-overlay"
          :aria-label="`切換至第 ${i + 1} 項`"
          @click="goTo(i)"
        />
      </div>

      <button
        v-if="items.length > 1"
        type="button"
        class="carousel3d-btn is-prev"
        aria-label="上一項"
        @click="prev"
      >
        <span aria-hidden="true">&#8249;</span>
      </button>
      <button
        v-if="items.length > 1"
        type="button"
        class="carousel3d-btn is-next"
        aria-label="下一項"
        @click="next"
      >
        <span aria-hidden="true">&#8250;</span>
      </button>
    </div>

    <div v-if="items.length > 1" class="carousel3d-dots">
      <button
        v-for="(_, i) in items"
        :key="`dot-${i}`"
        type="button"
        :class="{ 'is-active': i === activeIndex }"
        :aria-label="`第 ${i + 1} 項`"
        :aria-current="i === activeIndex ? 'true' : undefined"
        @click="goTo(i)"
      />
    </div>
  </section>
</template>
