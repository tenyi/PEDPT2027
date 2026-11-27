// 將 public/img 的原站素材最佳化，減少靜態網站體積
// 規則：
//   - 輪播照片  → JPEG，寬度上限 1600
//   - 頁面大標（Spotlight）→ JPEG，寬度上限 1200
//   - 獎學金照片 → JPEG，寬度上限 1000
//   - 組織圖／架構圖等線稿 → 保留 PNG（避免文字模糊），僅限制寬度
import { readdirSync, statSync, existsSync, renameSync, unlinkSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const DIR = 'public/img'
const OUT = 'public/img-opt'

if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true })

/** 依檔名判斷處理方式 */
function ruleOf(name) {
  if (name.includes('carouselbanner')) return { width: 1600, quality: 82 }
  if (name.includes('spotlight')) return { width: 1200, quality: 85 }
  if (name.includes('scholarships')) return { width: 1000, quality: 82 }
  // 組織圖、架構圖等含線條與文字者保留 PNG
  return { width: 1200, quality: 90, keepPng: true }
}

let before = 0
let after = 0

const files = readdirSync(DIR).filter(f => /\.(png|jpe?g)$/i.test(f))

for (const file of files) {
  const src = join(DIR, file)
  const rule = ruleOf(file)
  before += statSync(src).size

  const base = file.replace(/\.[A-Za-z0-9]+$/, '')
  const isPng = /\.png$/i.test(file)
  const target = rule.keepPng && isPng ? `${base}.png` : `${base}.jpg`
  const dest = join(OUT, target)

  try {
    const pipeline = sharp(src).resize({ width: rule.width, withoutEnlargement: true })
    if (/\.png$/i.test(target)) {
      await pipeline.png({ compressionLevel: 9, quality: 90 }).toFile(dest)
    } else {
      await pipeline.jpeg({ quality: rule.quality, mozjpeg: true }).toFile(dest)
    }
    after += statSync(dest).size
  } catch (err) {
    // 處理失敗時沿用原檔
    renameSync(src, join(OUT, file))
    after += statSync(join(OUT, file)).size
    console.error(`[fallback] ${file}: ${err.message}`)
  }
}

console.log(JSON.stringify({ files: files.length, beforeMB: +(before / 1048576).toFixed(1), afterMB: +(after / 1048576).toFixed(1) }, null, 2))
