import { beforeAll, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref, watch } from 'vue'
import SiteHeader from '~/components/SiteHeader.vue'

/** 這三個分類項在導覽列上不可點擊（僅作為下拉分類的標題） */
const DISABLED_TITLES = ['業務執掌', '統計資訊', '人才培育']

// SiteHeader 使用 Nuxt 的自動匯入（ref／watch／useRoute）與 NuxtLink 元件，
// 這裡以等价的輕量替身提供，避免為測試啟動整套 Nuxt 執行環境。
beforeAll(() => {
  vi.stubGlobal('ref', ref)
  vi.stubGlobal('watch', watch)
  vi.stubGlobal('useRoute', () => ({ path: '/' }))
})

/** 掛載頁首，回傳可查詢的 DOM */
function mountHeader() {
  return mount(SiteHeader, {
    global: {
      stubs: {
        NuxtLink: {
          props: ['to'],
          template: '<a :href="to"><slot /></a>',
        },
      },
    },
  })
}

/** 取得導覽列中文字相符的第一層項目 */
function topLevelItem(wrapper: ReturnType<typeof mountHeader>, title: string) {
  const item = wrapper.findAll('.main-nav > ul > li').find(li => li.text().startsWith(title))
  if (!item) throw new Error(`導覽列中找不到「${title}」`)
  return item
}

describe('頁首導覽列', () => {
  it('業務執掌／統計資訊／人才培育不會被渲染成連結', () => {
    const wrapper = mountHeader()
    for (const title of DISABLED_TITLES) {
      const item = topLevelItem(wrapper, title)
      const anchor = item.find(':scope > a')
      expect(anchor.exists(), `「${title}」不應是 <a> 元素`).toBe(false)
      // 以純文字節點呈現，且沒有可點擊的 href
      const label = item.find(':scope > .nav-parent')
      expect(label.exists(), `「${title}」應以 .nav-parent 呈現`).toBe(true)
      expect(label.text()).toContain(title)
      expect(label.attributes('href')).toBeUndefined()
    }
  })

  it('分類項的下拉清單仍然存在且子頁可點擊', () => {
    const wrapper = mountHeader()
    for (const title of DISABLED_TITLES) {
      const item = topLevelItem(wrapper, title)
      const links = item.findAll('.submenu a')
      expect(links.length, `「${title}」的下拉清單不應消失`).toBeGreaterThan(0)
      for (const link of links) {
        expect(link.attributes('href')).toBeTruthy()
      }
    }
  })

  it('實質內容頁仍是可點擊的連結', () => {
    const wrapper = mountHeader()
    for (const title of ['首頁', '服務項目', '外部法規']) {
      const item = topLevelItem(wrapper, title)
      const anchor = item.find(':scope > a')
      expect(anchor.exists(), `「${title}」應為連結`).toBe(true)
      expect(anchor.attributes('href')).toBeTruthy()
    }
  })

  it('導覽列不會出現指向分類落地頁的內部連結', () => {
    const wrapper = mountHeader()
    const hrefs = wrapper.findAll('.main-nav a').map(a => a.attributes('href') ?? '')
    for (const href of hrefs) {
      expect(href).not.toMatch(/\/(about|statistics|training)$/)
    }
  })
})
