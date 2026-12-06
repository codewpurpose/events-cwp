import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'

const output = resolve(process.argv[2] ?? 'out')
const prefix = '/' + (process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')
const port = Number(process.env.PORT ?? 4173)
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm',
}

createServer(async (request, response) => {
  const { pathname, search } = new URL(request.url ?? '/', 'http://localhost')
  let file
  let status = 200
  try {
    if (prefix !== '/' && pathname !== prefix && !pathname.startsWith(prefix + '/')) throw new Error('Outside base path')
    const relative = prefix === '/' ? pathname : pathname.slice(prefix.length)
    file = resolve(output, '.' + decodeURIComponent(relative || '/'))
    if (file !== output && !file.startsWith(output + sep)) throw new Error('Outside export')
    if ((await stat(file)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        response.writeHead(308, { location: pathname + '/' + search }).end()
        return
      }
      file = resolve(file, 'index.html')
      await stat(file)
    }
  } catch {
    file = resolve(output, '404.html')
    status = 404
  }

  const stream = createReadStream(file)
  stream.once('open', () => {
    response.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
    if (request.method === 'HEAD') {
      stream.destroy()
      response.end()
    } else stream.pipe(response)
  })
  stream.once('error', () => response.writeHead(status === 404 ? 404 : 500).end())
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${port}${prefix === '/' ? '/' : prefix + '/'}`))
