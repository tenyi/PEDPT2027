// 檢查文件中的連結與路徑是否有效：
//   1. Markdown 相對連結（./xx.md）→ 檔案是否存在
//   2. 文件中提到的專案路徑（反引號內的路徑）→ 檔案或目錄是否存在
//   3. 文件中提到的站點根相對路徑（/img/…、/files/…）→ 產物 .output/public 內是否存在
//   4. 產物站內連結 → 掃描 .output/public 的 HTML，確認站內 href／src 都指向存在的檔案
// 用法：bun run scripts/check-docs-links.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, dirname, resolve, relative } from 'node:path'

const DOC_FILES = [
  'README.md',
  'docs/README.md',
  ...readdirSync('docs').filter(f => f.endsWith('.md')).map(f => `docs/${f}`),
]

/** 範例佔位符（文件用來說明格式，非實際檔案） */
const PLACEHOLDER = /xxx|example|範例/i
/** 執行時才會產生的暫存目錄 */
const RUNTIME_DIRS = new Set(['public/img-opt'])

const problems = []
const skipped = { placeholders: 0, runtimeDirs: 0 }
const checked = { docLinks: 0, repoPaths: 0, sitePaths: 0, builtLinks: 0 }

/** 判斷看起來像「專案內路徑」的反引號內容 */
function looksLikeRepoPath(text) {
  return (
    /^(app|content|scripts|docs|public)\//.test(text) ||
    /^(nuxt\.config\.ts|package\.json|site\.config\.json|README\.md)$/.test(text)
  )
}

/** 判斷看起來像「站點根相對路徑」 */
function looksLikeSitePath(text) {
  return /^\/(img|files)\//.test(text)
}

for (const file of DOC_FILES) {
  const text = readFileSync(file, 'utf8')

  // 1. Markdown 連結
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const href = m[1].trim()
    if (/^(https?:|mailto:|#)/.test(href)) continue
    checked.docLinks++
    const target = resolve(dirname(file), href)
    if (!existsSync(target)) problems.push(`[失效連結] ${file} → ${href}`)
  }

  // 2/3. 反引號內的路徑
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    const p = m[1].trim().replace(/\/+$/, '')
    if (p.includes('*') || p.includes('<') || p.includes('>') || p.includes('…')) continue
    if (PLACEHOLDER.test(p)) {
      skipped.placeholders++
      continue
    }
    if (RUNTIME_DIRS.has(p)) {
      skipped.runtimeDirs++
      continue
    }

    if (looksLikeSitePath(p)) {
      checked.sitePaths++
      if (!existsSync(join('.output/public', p))) problems.push(`[站內路徑不存在] ${file} → ${p}`)
      continue
    }

    if (looksLikeRepoPath(p)) {
      checked.repoPaths++
      if (!existsSync(p)) problems.push(`[專案路徑不存在] ${file} → ${p}`)
    }
  }
}

// ---------------------------------------------------------------- 產物站內連結

const PUBLIC_DIR = '.output/public'
const site = JSON.parse(readFileSync('site.config.json', 'utf8')).base

/** 遞迴列出所有檔案 */
function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else out.push(full)
  }
  return out
}

if (existsSync(PUBLIC_DIR)) {
  const builtFiles = new Set(walk(PUBLIC_DIR).map(f => relative(PUBLIC_DIR, f).replace(/\\/g, '/')))
  for (const html of walk(PUBLIC_DIR).filter(f => f.endsWith('.html'))) {
    const text = readFileSync(html, 'utf8')
    for (const m of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = m[1]
      // 只檢查站內路徑（以掛載前綴開頭者）
      if (!url.startsWith(`${site}/`)) continue
      checked.builtLinks++
      const rel = url.slice(site.length + 1).split('#')[0].split('?')[0]
      if (!rel) continue
      // 目錄 → index.html；其餘 → 實際檔案
      const candidates = [rel, `${rel}/index.html`, `/${rel}`.slice(1)]
      if (!candidates.some(c => builtFiles.has(c))) {
        problems.push(`[產物連結失效] ${relative(PUBLIC_DIR, html)} → ${url}`)
      }
    }
  }
} else {
  problems.push('[產物不存在] 請先執行 bun run generate')
}

console.log(`檢查文件：${DOC_FILES.length} 份`)
console.log(`  相對連結 ${checked.docLinks} 筆、專案路徑 ${checked.repoPaths} 筆、站內路徑 ${checked.sitePaths} 筆`)
console.log(`  產物站內連結 ${checked.builtLinks} 筆`)
console.log(`  略過：範例佔位路徑 ${skipped.placeholders} 筆、執行期暫存目錄 ${skipped.runtimeDirs} 筆`)
if (problems.length === 0) {
  console.log('結果：全部有效，無失效連結')
} else {
  console.log(`結果：發現 ${problems.length} 個問題`)
  problems.forEach(p => console.log('  - ' + p))
  process.exitCode = 1
}
