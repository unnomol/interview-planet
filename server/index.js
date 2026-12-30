import process from 'node:process'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'
import express from 'express'
import { createAuthApi } from './auth.js'

const dist = resolve('dist')
if (!existsSync(resolve(dist, 'index.html'))) throw new Error('请先执行 npm run build')
const api = createAuthApi()
const app = express()
app.disable('x-powered-by')
app.use('/api', api.app)
app.use(express.static(dist))
app.get('/{*path}', (req, res) => res.sendFile(resolve(dist, 'index.html')))

const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '127.0.0.1'
const server = app.listen(port, host, () => {
  process.stdout.write('面试星球已启动 http://' + host + ':' + port + '/\n')
})
server.once('close', api.close)
process.once('SIGTERM', () => server.close())
process.once('SIGINT', () => server.close())
