/** Thin client for the dev server's file bridge (vite-plugins/fileBridge.ts). */

export async function readFile(path: string): Promise<string | null> {
  const res = await fetch(`/api/files/${path}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Read ${path} failed: ${res.status}`)
  return res.text()
}

export async function writeFile(path: string, contents: string): Promise<void> {
  const res = await fetch(`/api/files/${path}`, { method: 'PUT', body: contents })
  if (!res.ok) throw new Error(`Write ${path} failed: ${res.status}`)
}

export async function listDir(path: string): Promise<{ name: string; dir: boolean }[]> {
  const res = await fetch(`/api/list/${path}`)
  if (!res.ok) return []
  return res.json()
}

/** Subscribe to files changed on disk (for example by Claude). Returns an unsubscribe function. */
export function onFilesChanged(cb: (path: string) => void): () => void {
  if (!import.meta.hot) return () => {}
  const handler = (data: { path: string }) => cb(data.path)
  import.meta.hot.on('files:changed', handler)
  return () => import.meta.hot?.off('files:changed', handler)
}
