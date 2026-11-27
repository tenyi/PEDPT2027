// 一次性遷移：把既有內容檔中的掛載前綴拿掉。
// 內容檔改為存「站點根相對路徑」（如 /img/xxx.png），掛載前綴改由 site.config.json 統一處理。
// 腳本可重複執行（已無前綴時不會改動任何檔案）。
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const site = JSON.parse(readFileSync('site.config.json', 'utf8'))
const base = site.base

/** 需要處理的內容檔 */
const files = [
  ...readdirSync('content').filter(f => f.endsWith('.md')).map(f => join('content', f)),
  ...(existsSync('content/data')
    ? readdirSync('content/data').filter(f => f.endsWith('.json')).map(f => join('content/data', f))
    : []),
]

let changed = 0
for (const file of files) {
  const before = readFileSync(file, 'utf8')
  // 只替換「前綴 + /」的開頭路徑，避免動到內文純文字
  const after = before.split(`${base}/`).join('/')
  if (after !== before) {
    writeFileSync(file, after, 'utf8')
    changed++
    console.log(`已更新：${file}`)
  }
}

console.log(`完成：共檢查 ${files.length} 個檔案，更新 ${changed} 個（掛載前綴 ${base}）`)
