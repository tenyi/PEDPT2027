import { beforeAll, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref, watch } from 'vue'
import Carousel3D from '~/components/Carousel3D.vue'
import VideoGallery from '~/components/VideoGallery.vue'

// 模擬 Nuxt 自動匯入的 ref 與 watch
beforeAll(() => {
  vi.stubGlobal('ref', ref)
  vi.stubGlobal('watch', watch)
})

const SAMPLE_ITEMS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']

describe('Carousel3D 共用 3D 輪播元件', () => {
  it('初始焦點為第一項，並依循環偏移標記 data-offset 與 data-hidden', () => {
    const wrapper = mount(Carousel3D, {
      props: { items: SAMPLE_ITEMS },
      slots: {
        default: '<div class="slide">{{ params.item }}</div>',
      },
    })

    const items = wrapper.findAll('.carousel3d-item')
    expect(items).toHaveLength(7)
    expect(items[0].attributes('data-offset')).toBe('0')
    expect(items[1].attributes('data-offset')).toBe('1')
    expect(items[2].attributes('data-offset')).toBe('2')
    expect(items[3].attributes('data-hidden')).toBe('true')
    expect(items[4].attributes('data-hidden')).toBe('true')
    expect(items[5].attributes('data-offset')).toBe('-2')
    expect(items[6].attributes('data-offset')).toBe('-1')
  })

  it('點擊上一項與下一項會正確循環切換', async () => {
    const wrapper = mount(Carousel3D, {
      props: { items: SAMPLE_ITEMS },
    })

    // 從第 0 項點「上一項」應繞回最後一項（索引 6）
    await wrapper.find('.carousel3d-btn.is-prev').trigger('click')
    let items = wrapper.findAll('.carousel3d-item')
    expect(items[6].classes()).toContain('is-active')
    expect(items[0].attributes('data-offset')).toBe('1')

    // 再點「下一項」應回到第 0 項
    await wrapper.find('.carousel3d-btn.is-next').trigger('click')
    items = wrapper.findAll('.carousel3d-item')
    expect(items[0].classes()).toContain('is-active')
  })

  it('點擊側邊卡片或圓點可直接切換到該項目', async () => {
    const wrapper = mount(Carousel3D, {
      props: { items: SAMPLE_ITEMS },
    })

    // 點擊第 2 項上的覆蓋層
    const secondItemOverlay = wrapper.findAll('.carousel3d-item')[2].find('.carousel3d-overlay')
    await secondItemOverlay.trigger('click')
    expect(wrapper.findAll('.carousel3d-item')[2].classes()).toContain('is-active')

    // 點擊第 4 個圓點
    await wrapper.findAll('.carousel3d-dots button')[4].trigger('click')
    expect(wrapper.findAll('.carousel3d-item')[4].classes()).toContain('is-active')
  })
})

describe('VideoGallery 活動影片 3D 輪播', () => {
  it('僅對當前焦點影片渲染 iframe，其餘渲染縮圖，切換後同步更新', async () => {
    const wrapper = mount(VideoGallery, {
      global: {
        components: { Carousel3D },
      },
    })

    // 初始只有 1 個 iframe（第一部影片），其餘皆為縮圖
    expect(wrapper.findAll('iframe')).toHaveLength(1)
    const firstIframeSrc = wrapper.find('iframe').attributes('src')
    expect(wrapper.findAll('.video-thumb img')).toHaveLength(6)

    // 點擊下一部後，iframe 仍只有 1 個，但來源已切換
    await wrapper.find('.carousel3d-btn.is-next').trigger('click')
    expect(wrapper.findAll('iframe')).toHaveLength(1)
    expect(wrapper.find('iframe').attributes('src')).not.toBe(firstIframeSrc)
  })
})
