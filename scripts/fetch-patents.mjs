// 抓取既有專利 OpenData API，產出 content/data/patents.json
//
// API 端點（由系統既有 OpenData 提供，無需驗證）：
//   全部專利     https://journal.sinotech.org.tw/Patent/api/opendata/patents
//   只取維護中   .../patents?maintain=true
//   只取未維護   .../patents?maintain=false
//   單筆（依序號） .../patents/1
//
// 用法：
//   bun run scripts/fetch-patents.mjs              # 全部專利
//   bun run scripts/fetch-patents.mjs --maintain=true
import { writeFileSync } from 'node:fs'

const BASE = 'https://journal.sinotech.org.tw/Patent/api/opendata/patents'
const OUT = 'content/data/patents.json'

// 解析 --maintain=true|false 參數（未指定則抓全部）
const maintainArg = process.argv.find(a => a.startsWith('--maintain='))?.split('=')[1]
const url = maintainArg === 'true' || maintainArg === 'false'
  ? `${BASE}?maintain=${maintainArg}`
  : BASE

/** 將 API 的 ISO 日期轉為 YYYY-MM-DD；空值或無法解析時回傳空字串 */
function toDate(value) {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
}

const res = await fetch(url, { headers: { accept: 'application/json' } })
if (!res.ok) {
  throw new Error(`抓取失敗：HTTP ${res.status} ${url}`)
}

const raw = await res.json()
if (!Array.isArray(raw)) {
  throw new Error('API 回應不是陣列，格式可能已變更')
}

// 欄位正規化：統一補上空字串，避免版面出現 undefined/null
const items = raw.map(p => ({
  id: p.id,
  patent: p.patent ?? '',
  patentEnglish: p.patentEnglish ?? '',
  inventNumber: p.inventNumber ?? '',
  approveDate: toDate(p.approveDate),
  validStartDate: toDate(p.validStartDate),
  validEndDate: toDate(p.validEndDate),
  area: p.area ?? '',
  areaEnglish: p.areaEnglish ?? '',
  patentType: p.patentType ?? '',
  inventor: p.inventor ?? '',
  owner: p.owner ?? '',
  applyDate: toDate(p.applyDate),
  maintain: Boolean(p.maintain),
}))

writeFileSync(OUT, JSON.stringify({
  api: BASE,
  source: url,
  fetchedAt: new Date().toISOString().slice(0, 10),
  total: items.length,
  items,
}, null, 2), 'utf8')

console.log(JSON.stringify({
  out: OUT,
  source: url,
  total: items.length,
  maintained: items.filter(i => i.maintain).length,
}, null, 2))
