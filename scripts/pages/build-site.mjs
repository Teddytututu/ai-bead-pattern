// Assemble the browser-only workbench as a static site for GitHub Pages.
// Run after `pnpm build:cpu`. Output keeps the repository-relative layout the pages import from:
//   _site/apps/demo/{index.html,portfolio.html,src,assets}
//   _site/packages/{pattern-core,material-palettes}/dist
// The deterministic route runs entirely in the browser; model routes need the local Node server
// and show as unavailable on a static host.
import { cp, mkdir, rm, readFile, writeFile, access } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../../', import.meta.url))
const out = join(root, process.argv[2] ?? '_site')
const copies = [
  'apps/demo/index.html',
  'apps/demo/portfolio.html',
  'apps/demo/src',
  'apps/demo/assets',
  'packages/pattern-core/dist',
  'packages/material-palettes/dist',
]

for (const dist of ['packages/pattern-core/dist/index.js', 'packages/material-palettes/dist/index.js']) {
  try { await access(join(root, dist)) } catch { throw new Error(`${dist} is missing; run pnpm build:cpu first`) }
}
await rm(out, { recursive: true, force: true })
for (const path of copies) {
  await mkdir(join(out, path, '..'), { recursive: true })
  await cp(join(root, path), join(out, path), { recursive: true, filter: src => !src.endsWith('.map') })
}
// Keep the local experiment in the source; its server-only page is outside Pages.
const index = join(out, 'apps/demo/index.html')
const html = await readFile(index, 'utf8')
await writeFile(index, html.replace('id="regionExperiment"', 'id="regionExperiment" hidden style="display:none"'))
await writeFile(join(out, '.nojekyll'), '')
await writeFile(join(out, 'index.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>拼豆工作台</title><meta http-equiv="refresh" content="0; url=apps/demo/">
<p><a href="apps/demo/">打开拼豆工作台</a></p></html>\n`)
console.log(`Static workbench written to ${out}`)
