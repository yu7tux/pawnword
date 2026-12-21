import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

const page = readFileSync('site/index.html')
createServer((req, res) => {
  if (!['/', '/index.html'].includes(req.url)) return res.writeHead(404).end()
  res.writeHead(200, {'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store'})
  res.end(page)
}).listen(4173,'127.0.0.1', () => console.log('http://127.0.0.1:4173/'))
