import { describe, expect, it } from 'vitest'
import { NAV, type NavItem } from '~/utils/nav'

/** 這三個分類頁本身只是「列出子頁的框架頁」，導覽列上不可點擊 */
const DISABLED_TITLES = ['業務執掌', '統計資訊', '人才培育']

/** 這些是實質內容頁，必須維持可點擊 */
const CLICKABLE_TITLES = ['首頁', '服務項目', '外部法規']

const find = (title: string): NavItem => {
  const item = NAV.find(n => n.title === title)
  if (!item) throw new Error(`選單中找不到「${title}」`)
  return item
}

describe('導覽列選單結構', () => {
  it('業務執掌／統計資訊／人才培育維持不可點擊', () => {
    for (const title of DISABLED_TITLES) {
      expect(find(title).disabled, `「${title}」應為不可點擊`).toBe(true)
    }
  })

  it('實質內容頁仍可點擊', () => {
    for (const title of CLICKABLE_TITLES) {
      expect(find(title).disabled, `「${title}」不應被設為不可點擊`).toBeFalsy()
    }
  })

  it('不可點擊的分類項仍保有子頁，讓使用者能進入子頁', () => {
    for (const title of DISABLED_TITLES) {
      const item = find(title)
      expect(item.children?.length, `「${title}」應有子頁`).toBeGreaterThan(0)
    }
  })

  it('子頁本身一律可點擊（分類的不可點擊只影響分類標題）', () => {
    for (const item of NAV) {
      for (const child of item.children ?? []) {
        expect(child, `「${item.title}」的子頁「${child.title}」不應被停用`).toBeTruthy()
      }
    }
  })

  it('選單項目不重複', () => {
    const titles = NAV.map(n => n.title)
    expect(new Set(titles).size).toBe(titles.length)
  })
})
