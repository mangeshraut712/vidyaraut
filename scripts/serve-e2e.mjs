import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep, extname } from 'node:path'

// Serve the built Pages subpath on loopback for browser journeys. No API proxy.
const [prefix, port] = process.argv.slice(2)
const root = resolve('out')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.txt': 'text/plain', '.png': 'image/png', '.webp': 'image/webp',
  '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' }
createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (pathname === '/') return res.writeHead(302, { Location: prefix + '/' }).end()
    if (!pathname.startsWith(prefix + '/')) return res.writeHead(404).end()
    const file = resolve(root, pathname.slice(prefix.length + 1) + (pathname.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root + sep)) return res.writeHead(404).end()
    const content = await readFile(file)
    res.writeHead(200, { 'Content-Type': (types[extname(file)] || 'application/octet-stream') + '; charset=utf-8' })
    res.end(content)
  } catch {
    const missing = await readFile(resolve(root, '404.html')).catch(() => '404')
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(missing)
  }
}).listen(Number(port), '127.0.0.1')
