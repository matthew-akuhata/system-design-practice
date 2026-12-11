import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileBridge } from './vite-plugins/fileBridge.ts'

// Local only: the dev server binds to localhost and the file bridge never runs in a build.
export default defineConfig({
  plugins: [react(), fileBridge()],
  server: {
    host: 'localhost',
    port: 5180,
    strictPort: true,
  },
})
