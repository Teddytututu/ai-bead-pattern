import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import sharp from 'sharp'
import { getPalette } from '../../packages/material-palettes/dist/index.js'
import { createPatternDocument, patternMaterialsCsv, patternSvg } from '../../packages/pattern-core/dist/index.js'
import { checkMaterialsCsv, checkPatternDocument, checkPreviewPixels, checkPatternSvg } from './check.mjs'

const exec = promisify(execFile)
const repo = fileURLToPath(new URL('../../', import.meta.url))
const generator = fileURLToPath(new URL('./generate.mjs', import.meta.url))
const successFiles = ['checks.json', 'materials.csv', 'pattern.json', 'pattern.svg', 'preview.png']
const json = async file => JSON.parse(await readFile(file, 'utf8'))
async function temporaryDirectory(t) {
  const directory = await mkdtemp(path.join(tmpdir(), 'cpu-pattern-test-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  return directory
}
async function generate(input, output, ...extra) {
  try {
    const result = await exec(process.execPath, [generator, '--input', input, '--output', output,
      '--grid', '4', '--max-colors', '2', ...extra], { cwd: repo, timeout: 20_000 })
    return { code: 0, ...result }
  } catch (error) {
    if (typeof error.code !== 'number') throw error
    return { code: error.code, stdout: error.stdout, stderr: error.stderr }
  }
}
async function assertNoSuccessFiles(output) {
  const names = await readdir(output)
  assert.deepEqual(names.filter(name => successFiles.includes(name)), [])
}

test('a visible alpha mask exports one bead and fifteen empty cells', async t => {
  const directory = await temporaryDirectory(t)
  const input = path.join(directory, 'one-bead.png'), output = path.join(directory, 'result')
  const pixels = Buffer.alloc(4 * 4 * 4)
  pixels.set([255, 255, 255, 255], (1 * 4 + 1) * 4)
  await sharp(pixels, { raw: { width: 4, height: 4, channels: 4 } }).png().toFile(input)
  const result = await generate(input, output)
  assert.equal(result.code, 0, result.stderr)
  const doc = await json(path.join(output, 'pattern.json'))
  assert.equal(doc.totalBeads, 1)
  assert.equal(doc.materials[0].colorId, '80-19001')
  assert.equal(doc.grid.filter(index => index === -1).length, 15)
  assert.equal((await json(path.join(output, 'checks.json'))).ok, true)
  assert.equal(checkMaterialsCsv(doc, await readFile(path.join(output, 'materials.csv'), 'utf8')).ok, true)
  const png = await sharp(path.join(output, 'preview.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const preview = { width: png.info.width, height: png.info.height, data: png.data }
  assert.equal(checkPreviewPixels(doc, preview).ok, true)
  preview.data[3] = 255
  assert.equal(checkPreviewPixels(doc, preview).ok, false)
  const svg = await readFile(path.join(output, 'pattern.svg'), 'utf8')
  assert.equal(checkPatternSvg(doc, svg).ok, true)
  assert.equal(checkPatternSvg(doc, svg.replace('>80-19001<', '>wrong-code<')).ok, false)
  const movedLabel = svg.replace(/<text x="[^"]*" y="[^"]*" font-size="7"/, '<text x="0" y="0" font-size="7"')
  assert.equal(checkPatternSvg(doc, movedLabel).ok, false)
  const invisibleLabel = svg.replace(/font-size="7" fill="[^"]*"/, 'font-size="7" fill="#fff"')
  assert.equal(checkPatternSvg(doc, invisibleLabel).ok, false)
})

test('failed reruns clear old success products and successful reruns clear diagnostics', async t => {
  const directory = await temporaryDirectory(t)
  const input = path.join(directory, 'solid.png'), output = path.join(directory, 'result')
  await sharp({ create: { width: 4, height: 4, channels: 4, background: '#ff0000' } }).png().toFile(input)
  await mkdir(output)
  await writeFile(path.join(output, 'keep.txt'), 'Unrelated user file')
  const stock = path.join(directory, 'stock.json')
  const palette = await getPalette('perler-123')
  await writeFile(stock, JSON.stringify(Object.fromEntries(palette.colors.map(color => [color.id, 1]))))

  let result = await generate(input, output)
  assert.equal(result.code, 0, result.stderr)
  assert.equal((await json(path.join(output, 'checks.json'))).ok, true)
  result = await generate(input, output, '--inventory', stock)
  assert.equal(result.code, 2, result.stderr)
  await assertNoSuccessFiles(output)
  assert.equal((await json(path.join(output, 'diagnostics.json'))).status, 'best-effort')
  assert.ok((await json(path.join(output, 'request.json'))).inventory)

  result = await generate(input, output)
  assert.equal(result.code, 0, result.stderr)
  assert.equal((await json(path.join(output, 'checks.json'))).ok, true)
  assert.equal((await readdir(output)).includes('diagnostics.json'), false)
  result = await generate(input, output, '--grid', '0')
  assert.equal(result.code, 1, result.stderr)
  await assertNoSuccessFiles(output)
  const diagnostic = await json(path.join(output, 'diagnostics.json'))
  assert.equal(diagnostic.status, 'failed')
  assert.equal(diagnostic.stage, 'validate')
  assert.equal(await readFile(path.join(output, 'keep.txt'), 'utf8'), 'Unrelated user file')
})

test('the checker accepts BOM and quoted CSV but rejects broken grid, count and material code', () => {
  const pattern = { width: 2, height: 2, cells: [{ x: 0, y: 0, colorId: 'red' }],
    palette: [{ id: 'red', name: 'Quoted code', code: 'R,"1', hex: '#ff0000', rgb: [255, 0, 0] }],
    metadata: { paletteId: 'fixture', paletteVersion: 'v1', paletteBrand: 'Maker,\n"Sample"', totalBeads: 1 } }
  const doc = createPatternDocument(pattern), csv = patternMaterialsCsv(pattern)
  assert.equal(csv.startsWith('\uFEFF'), true)
  assert.equal(checkPatternDocument(doc).ok, true)
  assert.equal(checkMaterialsCsv(doc, csv).ok, true)
  assert.equal(checkPatternSvg(doc, patternSvg(pattern)).ok, true)
  for (const [mutate, message] of [
    [value => { value.grid[0] = 99 }, /Invalid grid index/],
    [value => { value.materials[0].count = 2 }, /Materials mismatch/],
    [value => { value.materials[0].code = 'TYPO' }, /Material color identity mismatch/],
  ]) {
    const damaged = structuredClone(doc)
    mutate(damaged)
    const check = checkPatternDocument(damaged)
    assert.equal(check.ok, false)
    assert.match(check.errors.join('; '), message)
  }
  const repeatedLabel = structuredClone(doc)
  repeatedLabel.colors.push({ ...doc.colors[0], id: 'another', code: ' ' + doc.colors[0].code + ' ' })
  assert.equal(checkPatternDocument(repeatedLabel).ok, false)
  const multilineLabel = structuredClone(doc)
  multilineLabel.colors[0].code = 'R\n1'
  multilineLabel.materials[0].code = 'R\n1'
  assert.match(checkPatternDocument(multilineLabel).errors.join('; '), /single line without tabs/)
})
