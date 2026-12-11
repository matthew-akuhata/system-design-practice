import fs from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'

/**
 * Local file bridge between the app and the repo folder.
 *
 *   GET  /api/files/<path>   read a file
 *   PUT  /api/files/<path>   write a file (body = file contents)
 *   GET  /api/list/<dir>     list a directory
 *
 * Only paths under the allowed roots are served. Changes made on disk (for example by
 * Claude writing assessment.json) are pushed to the app as a `files:changed` HMR event.
 */
const ALLOWED_ROOTS = ['sessions', 'problems']

export function fileBridge(): Plugin {
  let root = process.cwd()

  const resolveSafe = (rel: string): string | null => {
    const clean = decodeURIComponent(rel).replace(/^\/+/, '')
    const abs = path.resolve(root, clean)
    const ok = ALLOWED_ROOTS.some((r) => {
      const base = path.resolve(root, r)
      return abs === base || abs.startsWith(base + path.sep)
    })
    return ok ? abs : null
  }

  return {
    name: 'file-bridge',
    configResolved(config) {
      root = config.root
    },
    configureServer(server) {
      for (const r of ALLOWED_ROOTS) server.watcher.add(path.resolve(root, r))

      const notify = (file: string) => {
        const rel = path.relative(root, file)
        if (ALLOWED_ROOTS.some((r) => rel.startsWith(r + path.sep))) {
          server.ws.send({ type: 'custom', event: 'files:changed', data: { path: rel.split(path.sep).join('/') } })
        }
      }
      server.watcher.on('add', notify)
      server.watcher.on('change', notify)

      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? ''
        const isFiles = url.startsWith('/api/files/')
        const isList = url.startsWith('/api/list/')
        if (!isFiles && !isList) return next()

        const rel = url.replace(/^\/api\/(files|list)\//, '').split('?')[0]
        const abs = resolveSafe(rel)
        if (!abs) {
          res.statusCode = 403
          return res.end('Path outside sessions/ and problems/')
        }

        try {
          if (isList && req.method === 'GET') {
            const entries = await fs.readdir(abs, { withFileTypes: true })
            res.setHeader('Content-Type', 'application/json')
            return res.end(
              JSON.stringify(entries.map((e) => ({ name: e.name, dir: e.isDirectory() }))),
            )
          }
          if (isFiles && req.method === 'GET') {
            res.setHeader('Cache-Control', 'no-store')
            return res.end(await fs.readFile(abs))
          }
          if (isFiles && req.method === 'PUT') {
            const chunks: Buffer[] = []
            for await (const chunk of req) chunks.push(chunk as Buffer)
            await fs.mkdir(path.dirname(abs), { recursive: true })
            await fs.writeFile(abs, Buffer.concat(chunks))
            res.statusCode = 204
            return res.end()
          }
          res.statusCode = 405
          return res.end()
        } catch (err) {
          const code = (err as NodeJS.ErrnoException).code
          if (isList && code === 'ENOENT') {
            res.setHeader('Content-Type', 'application/json')
            return res.end('[]')
          }
          res.statusCode = code === 'ENOENT' ? 404 : 500
          return res.end(String(err))
        }
      })
    },
  }
}
