import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'

const root = fileURLToPath(new URL('../../../../', import.meta.url))
test('Pages output hides the local eye-mask experiment and preserves the local control', async () => {
  const out = await mkdtemp(join(root, '.pages-test-'))
  try {
    execFileSync(process.execPath, ['scripts/pages/build-site.mjs', basename(out)], { cwd: root })
    const built = await readFile(join(out, 'apps/demo/index.html'), 'utf8')
    const button = built.match(/<button\b[^>]*\bid="regionExperiment"[^>]*>/)?.[0]
    assert.ok(button, 'The JS control remains available for event binding')
    assert.match(button, /\bhidden\b/)
    assert.match(button, /style="display:\s*none"/)
    const local = await readFile(join(root, 'apps/demo/index.html'), 'utf8')
    assert.doesNotMatch(local.match(/<button\b[^>]*\bid="regionExperiment"[^>]*>/)?.[0] ?? '', /\bhidden\b/)
  } finally {
    await rm(out, { recursive: true, force: true })
  }
})
