import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 產物層級的保險：確認「業務執掌／統計資訊／人才培育」在實際產出的 HTML 中
 * 不是連結，且三個分類落地頁沒有被產生。
 * 需先執行 bun run generate；若尚未建置則略過（會輸出提示）。
 */
const PUBLIC_DIR = '.output/public'
const DISABLED_TITLES = ['業務執掌', '統計資訊', '人才培育']
const LANDING_ROUTES = ['about', 'statistics', 'training']

/** 遞迴列出所有檔案 */
function walk(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else out.push(full)
  }
  return out
}

const built = existsSync(PUBLIC_DIR)

describe('靜態產物', () => {
  it.skipIf(!built)('產物中沒有分類落地頁', () => {
    for (const route of LANDING_ROUTES) {
      expect(
        existsSync(join(PUBLIC_DIR, route)),
        `分類落地頁 /${route}/ 不應被產生（沒有任何內部連結指向它）`,
      ).toBe(false)
    }
  })

  it.skipIf(!built)('分類標題在產物中不是 <a> 連結', () => {
    const htmlFiles = walk(PUBLIC_DIR).filter(f => f.endsWith('.html'))
    expect(htmlFiles.length).toBeGreaterThan(0)
    for (const file of htmlFiles) {
      const html = readFileSync(file, 'utf8')
      for (const title of DISABLED_TITLES) {
        // 檢查該標題是否出現在錨點內
        const inAnchor = new RegExp(`<a[^>]*>[^<]*${title}`).test(html)
        expect(inAnchor, `${file} 中「${title}」不應出現在連結內`).toBe(false)
      }
    }
  })

  it.skipIf(!built)('子頁連結仍存在於產物中', () => {
    const html = readFileSync(join(PUBLIC_DIR, 'index.html'), 'utf8')
    for (const route of ['duties', 'organization', 'patents', 'videos', 'scholarships']) {
      expect(html, `首頁選單應連到 /${route}`).toContain(`/${route}`)
    }
  })
})
