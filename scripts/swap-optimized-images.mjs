// 將最佳化後的圖片換入 public/img，並同步更新內容檔（Markdown／JSON）中的圖片引用
import { readdirSync, existsSync, statSync, renameSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join, extname, basename } from 'node:path'

const SRC = 'public/img'
const OPT = 'public/img-opt'

/** 建立 舊檔名 → 新檔名 的對照（最佳化器以相同主檔名輸出 .jpg 或 .png） */
const mapping = new Map()
for (const file of readdirSync(SRC)) {
  const base = basename(file, extname(file))
  const jpg = `${base}.jpg`
  const png = `${base}.png`
  if (existsSync(join(OPT, jpg))) mapping.set(file, jpg)
  else if (existsSync(join(OPT, png)) && png !== file) mapping.set(file, png)
}

/** 遞迴列出內容檔 */
function listFiles(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...listFiles(p))
    else out.push(p)
  }
  return out
}

// 更新內容檔中的引用
let changed = 0
for (const file of listFiles('content')) {
  if (!/\.(md|json)$/i.test(file)) continue
  let text = readFileSync(file, 'utf8')
  const before = text
  for (const [oldName, newName] of mapping) {
    text = text.replaceAll(`/img/${oldName}`, `/img/${newName}`)
  }
  if (text !== before) {
    writeFileSync(file, text, 'utf8')
    changed++
  }
}

// 換入最佳化檔案
let beforeSize = 0
let afterSize = 0
for (const file of readdirSync(SRC)) {
  beforeSize += statSync(join(SRC, file)).size
}
for (const file of readdirSync(OPT)) {
  renameSync(join(OPT, file), join(SRC, file))
}
for (const file of readdirSync(SRC)) {
  afterSize += statSync(join(SRC, file)).size
}
rmSync(OPT, { recursive: true, force: true })

console.log(JSON.stringify({
  renamed: mapping.size,
  contentFilesUpdated: changed,
  beforeMB: +(beforeSize / 1048576).toFixed(1),
  afterMB: +(afterSize / 1048576).toFixed(1),
}, null, 2))
