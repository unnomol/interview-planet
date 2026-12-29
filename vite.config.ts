import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import vue from '@vitejs/plugin-vue'

async function attachApi(server: ViteDevServer | PreviewServer) {
  const { createAuthApi } = await import('./server/auth.js')
  const api = createAuthApi()
  server.middlewares.use('/api', api.app)
  server.httpServer?.once('close', api.close)
}

export default defineConfig({
  plugins: [
    vue(),
    { name: 'planet-api', configureServer: attachApi, configurePreviewServer: attachApi },
  ],
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '.node-path',
        '**/server/**',
        '**/*.sqlite*',
        '**/*.log',
      ],
    },
    watch: { ignored: ['**/server/data/**'] },
  },
})
