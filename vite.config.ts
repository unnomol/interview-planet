import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import vue from '@vitejs/plugin-vue'

async function attachApi(server: ViteDevServer | PreviewServer) {
  const { createAuthApi } = await import('./server/auth.js')
  const api = createAuthApi()
  server.middlewares.use('/api', api.app)
  server.httpServer?.once('close', api.close)
}

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages'
  return {
    base: pages ? '/interview-planet/' : '/',
    build: { outDir: pages ? 'dist-pages' : 'dist' },
    plugins: [
      vue(),
      pages
        ? {
            name: 'static-pages',
            generateBundle() {
              this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' })
            },
          }
        : { name: 'planet-api', configureServer: attachApi, configurePreviewServer: attachApi },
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
  }
})
