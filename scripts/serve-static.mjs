// 以 Bun 啟動簡易靜態伺服器，供本機檢視 nuxt generate 的靜態產物
// 用法：bun run scripts/serve-static.mjs [port]
import { existsSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'

const ROOT = '.output/public'
const PORT = Number(process.argv[2] ?? 4000)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url)
    let path = join(ROOT, decodeURIComponent(url.pathname))
    // 目錄一律導向 index.html
    if (!existsSync(path) || statSync(path).isDirectory()) {
      path = join(path, 'index.html')
    }
    if (!existsSync(path)) {
      return new Response('404 Not Found', { status: 404 })
    }
    const file = Bun.file(path)
    return new Response(file, {
      headers: { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' },
    })
  },
})

console.log(`static server on http://localhost:${PORT} (root: ${ROOT})`)
