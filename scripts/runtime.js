import { existsSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import process from 'node:process'
import { URL } from 'node:url'

// 允许同一台机器上用已有的新版 Node 运行后端，不改变全局 Node 版本。
const config = new URL('../.node-path', import.meta.url)
const node = existsSync(config) ? readFileSync(config, 'utf8').trim() : process.execPath
const result = spawnSync(node, process.argv.slice(2), { stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1
