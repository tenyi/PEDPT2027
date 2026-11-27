// 抓取舊站各頁 HTML 並解析出主要內容區塊，做為後續轉 Markdown 的來源。
// 舊站需要 Windows 整合驗證，因此用 curl.exe --negotiate 帶機器憑證下載。
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as cheerio from 'cheerio'

const BASE = 'https://iisinc.sinotech.org.tw/PEDPT/'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const RAW = '.scratch/raw'
const OUT = '.scratch/pages'

/** 要抓取的頁面：名稱同時作為舊站 aspx 檔名與新站路由 slug */
export const PAGES = [
  'Home', 'About', 'Overview', 'Duties', 'Organization', 'Services',
  'Statistics', 'Information', 'Patents', 'Softwares', 'Books', 'Papers',
  'Training', 'Videos', 'SharingPlatform', 'Scholarships', 'Regulations',
]

mkdirSync(RAW, { recursive: true })
mkdirSync(OUT, { recursive: true })

/** 以 Windows 整合驗證下載頁面 HTML */
function download(slug) {
  const file = join(RAW, `${slug}.html`)
  execFileSync('curl.exe', [
    '-s', '--negotiate', '-u', ':', '-A', UA,
    '-o', file, `${BASE}${slug}.aspx`,
  ])
  return readFileSync(file, 'utf8')
}

/** 取出主要內容區塊的 HTML：sfMiddlemaincurrent 內第一個 sfModulecontent */
function extractContent(html) {
  const $ = cheerio.load(html)
  const $main = $('#sfMiddlemaincurrent')
  const $content = $main.find('.sfModulecontent').first()
  const contentHtml = ($content.length ? $content.html() : '') ?? ''
  const title = $('title').text().replace(/\s+/g, ' ').trim()

  // 頁面大標圖（舊站放在 Spotlight 區塊），例如 OverviewTitle.png
  const bannerImages = []
  $('img').each((_, el) => {
    const src = $(el).attr('src') ?? ''
    if (/Spotlight/i.test(src)) bannerImages.push(src)
  })

  // 內容區塊內的 iframe（指向其他舊系統，例如 RDMIS-PEDPT）
  const iframes = []
  $content.find('iframe').each((_, el) => {
    const src = $(el).attr('src') ?? ''
    if (src) iframes.push(src)
  })

  return { title, contentHtml, bannerImages, iframes }
}

const summary = []
for (const slug of PAGES) {
  const html = download(slug)
  const parsed = extractContent(html)
  writeFileSync(join(OUT, `${slug}.json`), JSON.stringify(parsed, null, 2), 'utf8')
  summary.push({
    slug,
    bytes: html.length,
    title: parsed.title,
    contentLen: parsed.contentHtml.length,
    iframes: parsed.iframes,
    banner: parsed.bannerImages,
  })
}

console.log(JSON.stringify(summary, null, 2))
