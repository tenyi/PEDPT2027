// 由 .scratch 解析結果產生新站的內容檔：
//   1. 下載舊站圖片到 public/img，並建立「舊 src → 新路徑」對照表
//   2. 抽取結構化資料到 content/data/*.json（輪播、服務卡片、法規、影片、RDMIS 三張表）
//   3. 產生各頁 Markdown 到 content/*.md（含 frontmatter）
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import * as cheerio from 'cheerio'
import TurndownService from 'turndown'
import { gfm } from 'turndown-plugin-gfm'

const SITE = 'https://iisinc.sinotech.org.tw'
const APP = `${SITE}/PEDPT/`
// 內容檔一律存「站點根相對路徑」（如 /img/xxx.png），不帶掛載前綴。
// 掛載前綴的唯一設定處是根目錄 site.config.json，前端渲染時由 app/utils/paths.ts 補上。
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const RAW = '.scratch/raw'
const PAGES_DIR = '.scratch/pages'
const RDMIS_DIR = '.scratch/rdmis'
const IMG_OUT = 'public/img'

mkdirSync(IMG_OUT, { recursive: true })
mkdirSync('content/data', { recursive: true })

/** 圖片對照表：舊站台徑 → 新站 /img/xxx */
const imageMap = new Map()

/** 將舊站相對路徑轉為可下載的完整網址 */
function resolveUrl(src) {
  if (/^https?:\/\//i.test(src)) return src
  if (src.startsWith('/PEDPT/')) return `${SITE}${src}`
  if (src.startsWith('/')) return `${SITE}${src}`
  return `${APP}${src.replace(/^\.\//, '')}`
}

/** 產生乾淨的檔名：保留 ASCII 片段，非 ASCII 以雜湊補足避免撞名 */
function safeName(src, ext) {
  const ascii = src
    .replace(/^\.\//, '')
    .replace(/\.[A-Za-z0-9]+$/, '')
    .split(/[\\/]/)
    .filter(Boolean)
    .join('-')
    .replace(/[^A-Za-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
  const hash = createHash('sha1').update(src).digest('hex').slice(0, 6)
  const base = ascii || 'img'
  return `${base}-${hash}${ext}`
}

/** 下載單一檔案（需 Windows 整合驗證），回傳是否成功 */
function download(url, dest) {
  try {
    execFileSync('curl.exe', ['-s', '--negotiate', '-u', ':', '-A', UA, '-o', dest, url], { stdio: 'pipe' })
    return existsSync(dest) && readFileSync(dest).length > 0
  } catch {
    return false
  }
}

/** 下載圖片並回傳新站台徑 */
function fetchImage(src) {
  if (!src || /^(data|javascript):/i.test(src)) return null
  if (imageMap.has(src)) return imageMap.get(src)
  const url = resolveUrl(src)
  if (!/^https?:\/\//i.test(url)) return null
  const ext = (src.match(/\.([A-Za-z0-9]{2,4})(?:\?|$)/) ?? [, 'png'])[1].toLowerCase()
  // safeName 已含副檔名
  const name = safeName(src, `.${ext}`)

  // 已最佳化過的檔案可能改為 .jpg，先確認既有的實際檔名
  let finalName = null
  for (const candidate of [name, name.replace(/\.png$/i, '.jpg')]) {
    if (existsSync(join(IMG_OUT, candidate))) {
      finalName = candidate
      break
    }
  }
  if (!finalName) {
    finalName = name
    if (!download(url, join(IMG_OUT, finalName))) return null
  }

  // 站點根相對路徑（掛載前綴於渲染時補上）
  const local = `/img/${finalName}`
  imageMap.set(src, local)
  return local
}

/** 將內容 HTML 內的 <img src> 換成本地路徑 */
function localizeImages(html) {
  const $ = cheerio.load(`<div id="__root">${html}</div>`)
  $('img').each((_, el) => {
    const src = $(el).attr('src') ?? ''
    const local = fetchImage(src)
    if (local) $(el).attr('src', local)
  })
  return $('#__root').html() ?? ''
}

// ---------------------------------------------------------------- 舊站頁面設定

/** 每頁的選單標題、排序與呈現方式 */
const META = {
  index: { title: '首頁', order: 0, component: 'home' },
  about: { title: '業務執掌', order: 1, component: 'children', children: ['overview', 'duties', 'organization'] },
  overview: { title: '歷史沿革', order: 11 },
  duties: { title: '部門執掌', order: 12 },
  organization: { title: '組織架構', order: 13 },
  services: { title: '服務項目', order: 2, component: 'services' },
  statistics: { title: '統計資訊', order: 3, component: 'children', children: ['information', 'patents', 'softwares', 'books', 'papers'] },
  information: { title: '資訊環境', order: 31 },
  // 專利列表：資料改由既有專利 OpenData API 供應（scripts/fetch-patents.mjs 抓取成 JSON）
  patents: { title: '專利列表', order: 32, component: 'patents', banner: '/img/images-spotlight-patentstitle-1a75e5.jpg' },
  // 程式／叢書／論文列表沿用 RDMIS 既有系統，以 iframe 嵌入（原系統為他方所維護，不自行改寫）
  softwares: { title: '程式列表', order: 33, component: 'iframe', iframe: 'https://iisinc.sinotech.org.tw/RDMIS/RDProgramQuery2.aspx', height: 620 },
  books: { title: '叢書列表', order: 34, component: 'iframe', iframe: 'https://iisinc.sinotech.org.tw/RDMIS/RDBookQuery2.aspx', height: 620 },
  papers: { title: '論文列表', order: 35, component: 'iframe', iframe: 'https://iisinc.sinotech.org.tw/RDMIS-PEDPT/ThesisInquire2.aspx', height: 620 },
  training: { title: '人才培育', order: 4, component: 'children', children: ['videos', 'sharing-platform', 'scholarships'] },
  videos: { title: '活動影片', order: 41, component: 'videos' },
  // 學習共享平臺沿用既有 SeminarReport 系統，以 iframe 嵌入（該系統為他方所維護，不自行改寫）
  'sharing-platform': { title: '學習共享平台', order: 42, component: 'iframe', iframe: 'https://iisinc.sinotech.org.tw/SeminarReport/', height: 700 },
  scholarships: { title: '獎學金', order: 43, component: 'scholarships' },
  regulations: { title: '外部法規', order: 5, component: 'regulations' },
}

// ---------------------------------------------------------------- 首頁輪播

function buildCarousel() {
  const html = readFileSync(join(RAW, 'Home.html'), 'utf8')
  const $ = cheerio.load(html)
  const items = []
  $('#sfBanner .carousel-inner .item').each((_, el) => {
    const $el = $(el)
    const src = $el.find('img').attr('src') ?? ''
    const caption = $el.find('.carousel-caption').text().replace(/\s+/g, ' ').trim()
    const local = fetchImage(src)
    if (local) items.push({ src: local, title: caption })
  })
  writeFileSync('content/data/carousel.json', JSON.stringify(items, null, 2), 'utf8')
  return items
}

// ---------------------------------------------------------------- 服務項目卡片

function buildServices(contentHtml) {
  const $ = cheerio.load(`<div id="__root">${contentHtml}</div>`)
  const groups = []
  $('#__root > #WRAPPER > div').each((_, el) => {
    const $el = $(el)
    const title = $el.find('.Services_Title').first().text().replace(/\s+/g, ' ').trim()
    const titleBg = ($el.find('.Services_Title').first().attr('style') ?? '').match(/background-color:\s*([^;"]+)/i)?.[1]?.trim() ?? '#4472C4'
    const cardBg = ($el.attr('style') ?? '').match(/background-color:\s*([^;"]+)/i)?.[1]?.trim() ?? '#f5f5f5'
    const links = []
    $el.find('li').each((_, li) => {
      const $li = $(li)
      const $a = $li.find('a').first()
      const text = $a.text().replace(/\s+/g, ' ').trim()
      if (!text) return
      links.push({ text, href: $a.attr('href') ?? '' })
    })
    if (title) groups.push({ title, titleBg, cardBg, links })
  })
  writeFileSync('content/data/services.json', JSON.stringify(groups, null, 2), 'utf8')
  return groups
}

// ---------------------------------------------------------------- 外部法規

function buildRegulations(contentHtml) {
  // 舊站把資料寫在 <script> 內的 JSON 陣列中
  const match = contentHtml.match(/var\s+jsonString\s*=\s*(\[[\s\S]*?\])\s*;/)
  const rows = match ? JSON.parse(match[1]) : []
  writeFileSync('content/data/regulations.json', JSON.stringify(rows, null, 2), 'utf8')
  return rows
}

// ---------------------------------------------------------------- 活動影片

function buildVideos(contentHtml) {
  const $ = cheerio.load(`<div id="__root">${contentHtml}</div>`)
  const videos = []
  $('#__root .vx').each((_, el) => {
    const $el = $(el)
    const src = $el.find('iframe').attr('src') ?? ''
    const id = src.match(/(?:embed\/|v=)([\w-]{6,})/)?.[1] ?? ''
    const title = $el.find('.vx_title').text().replace(/\s+/g, ' ').trim()
    if (id) videos.push({ id, title, embed: `https://www.youtube.com/embed/${id}` })
  })
  writeFileSync('content/data/videos.json', JSON.stringify(videos, null, 2), 'utf8')
  return videos
}

// ---------------------------------------------------------------- 獎學金圖庫

function buildScholarshipGallery(contentHtml) {
  const $ = cheerio.load(`<div id="__root">${contentHtml}</div>`)
  const images = []
  $('#__root .vx img, #__root img').each((_, el) => {
    const src = $(el).attr('src') ?? ''
    const local = fetchImage(src)
    if (local) images.push({ src: local })
  })
  writeFileSync('content/data/scholarships.json', JSON.stringify(images, null, 2), 'utf8')
  return images
}

// ---------------------------------------------------------------- Markdown 轉換

const turndown = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  emDelimiter: '*',
})
turndown.use(gfm)

/** 舊站用 <div class="sinotech_content"> 段落，改以一般段落呈現 */
turndown.addRule('sinotechContent', {
  filter: (node) => node.nodeName === 'DIV' && (node.getAttribute('class') ?? '').includes('sinotech_content'),
  replacement: (content) => `\n\n${content.trim()}\n\n`,
})

/** 忽略舊站殘留的空白清單項目（li.li_null） */
turndown.addRule('skipEmptyLi', {
  filter: (node) => node.nodeName === 'LI' && (node.getAttribute('class') ?? '').includes('li_null'),
  replacement: () => '',
})

/** 移除 style / script 內容 */
function stripNoise(html) {
  const $ = cheerio.load(`<div id="__root">${html}</div>`)
  $('style, script').remove()
  return $('#__root').html() ?? ''
}

/** 產生 YAML frontmatter */
function frontmatter(obj) {
  const lines = ['---']
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null) continue
    if (Array.isArray(value)) {
      lines.push(`${key}:`)
      for (const v of value) lines.push(`  - ${JSON.stringify(v)}`)
    } else {
      lines.push(`${key}: ${JSON.stringify(value)}`)
    }
  }
  lines.push('---')
  return lines.join('\n')
}

// ---------------------------------------------------------------- 主流程

/** 新站 slug → 舊站抓取檔名 */
const SOURCE = {
  index: 'Home',
  about: 'About',
  overview: 'Overview',
  duties: 'Duties',
  organization: 'Organization',
  services: 'Services',
  statistics: 'Statistics',
  information: 'Information',
  patents: 'Patents',
  softwares: 'Softwares',
  books: 'Books',
  papers: 'Papers',
  training: 'Training',
  videos: 'Videos',
  'sharing-platform': 'SharingPlatform',
  scholarships: 'Scholarships',
  regulations: 'Regulations',
}

const carousel = buildCarousel()
const parsed = {}
for (const slug of Object.keys(META)) {
  const file = join(PAGES_DIR, `${SOURCE[slug]}.json`)
  if (existsSync(file)) parsed[slug] = JSON.parse(readFileSync(file, 'utf8'))
}

// 首頁：輪播圖片需先下載
const homeHtml = parsed.index?.contentHtml ?? ''

// 各頁的頁面大標（Spotlight）圖片
for (const [slug, meta] of Object.entries(META)) {
  const p = parsed[slug]
  if (!p) continue
  for (const src of p.bannerImages) {
    const local = fetchImage(src)
    if (local) meta.banner = local
  }
}

// 內容內文圖片（先下載，才能在 Markdown 中換成本地路徑）
for (const [slug, p] of Object.entries(parsed)) {
  p.localized = localizeImages(p.contentHtml)
}

// 服務項目、法規、影片的資料
const services = buildServices(stripNoise(parsed.services.contentHtml))
const regulations = buildRegulations(parsed.regulations.contentHtml)
const videos = buildVideos(stripNoise(parsed.videos.contentHtml))
const scholarshipGallery = buildScholarshipGallery(parsed.scholarships.contentHtml)

/** 專利列表頁的說明文字（舊站頁面失效，資料改由既有專利 OpenData API 供應） */
const PATENTS_BODY = `中興社之研發專利以工程實務為主，強調高實用性。假如您想進一步了解本社專利之內容，請您與本社專員連絡。

連絡資訊

馬小姐
886-2-87919198#473
pony@sinotech.org.tw`

// 產生 Markdown
for (const [slug, meta] of Object.entries(META)) {
  const p = parsed[slug]
  const fm = { ...meta }
  let body = ''
  if (slug === 'patents') {
    body = PATENTS_BODY
  } else if (p) {
    body = turndown.turndown(stripNoise(p.localized)).trim()
  }
  // 獎學金的圖片另以圖庫元件呈現，正文不再重複圖片
  if (meta.component === 'scholarships') {
    body = body.split('\n').filter(line => !line.trim().startsWith('![')).join('\n').replace(/\n{3,}/g, '\n\n').trim()
  }
  const md = `${frontmatter(fm)}\n\n${body}\n`
  writeFileSync(`content/${slug}.md`, md, 'utf8')
}

// 品牌素材
const logo = fetchImage('Modules/SinotechMenu/images/pedpt_logo.png')
writeFileSync('content/data/site.json', JSON.stringify({
  logo: logo ?? '/img/logo.png',
  title: '企劃推廣處',
  subtitle: 'PLAN',
  org: '中興工程顧問社',
}, null, 2), 'utf8')

// 對照表輸出，方便人工檢查
writeFileSync('.scratch/image-map.json', JSON.stringify(Object.fromEntries(imageMap), null, 2), 'utf8')

console.log(JSON.stringify({
  carousel: carousel.length,
  services: services.length,
  regulations: regulations.length,
  videos: videos.length,
  images: imageMap.size,
}, null, 2))
