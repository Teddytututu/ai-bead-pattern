import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { createPatternAlgorithm, createPatternDocument, patternMaterialsCsv, patternSvg } from '../../packages/pattern-core/dist/index.js'
import { getPalette } from '../../packages/material-palettes/dist/index.js'
import { checkPatternDocument, checkMaterialsCsv, checkPreviewPixels, checkPatternSvg } from './check.mjs'

const repo = fileURLToPath(new URL('../../', import.meta.url))
const args = { input: path.join(repo, 'tests/fixtures/images/frog.jpg'), output: path.join(repo, 'output/cpu-pattern'),
  palette: 'perler-123', grid: '32', 'max-colors': '12', alpha: 'mask' }
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i]?.replace(/^--/, '')
  if (!['input', 'output', 'palette', 'grid', 'max-colors', 'alpha', 'inventory'].includes(key) || !process.argv[i + 1]) {
    throw new Error('Options: --input FILE --output DIR --palette ID --grid N --max-colors N --alpha mask|composite --inventory JSON')
  }
  args[key] = process.argv[i + 1]
}
const grid = Number(args.grid), maxColors = Number(args['max-colors'])
const successFiles = ['pattern.json', 'materials.csv', 'pattern.svg', 'preview.png', 'checks.json']
async function clearSuccessFiles() {
  for (const name of successFiles) await rm(path.join(args.output, name), { force: true })
}
await mkdir(args.output, { recursive: true })
// A failed rerun must never leave a previous successful pattern beside a new request.
await clearSuccessFiles()
await rm(path.join(args.output, 'diagnostics.json'), { force: true })
await rm(path.join(args.output, 'request.json'), { force: true })
let stage = 'validate'
try {
  if (!['mask', 'composite'].includes(args.alpha)) throw new Error('alpha must be mask or composite')
  if (!Number.isInteger(grid) || grid < 1 || grid > 96 || !Number.isInteger(maxColors) || maxColors < 1 || maxColors > 48) throw new Error('grid must be 1..96; max-colors must be 1..48')
  stage = 'decode'
  const inputBytes = await readFile(args.input)
  const inputSha256 = createHash('sha256').update(inputBytes).digest('hex')
  // Match the CPU preview's bounded input. Rotation is applied before resize.
  const decoded = await sharp(inputBytes, { limitInputPixels: 20_000_000 }).rotate()
    .resize({ width: 512, height: 512, fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const image = { width: decoded.info.width, height: decoded.info.height, data: new Uint8ClampedArray(decoded.data) }
  const catalog = await getPalette(args.palette)
  const inventory = args.inventory ? JSON.parse(await readFile(args.inventory, 'utf8')) : undefined
  const palette = inventory === undefined ? catalog : { ...catalog, inventory }
  const alpha = Float32Array.from({ length: image.width * image.height }, (_, i) => image.data[i * 4 + 3] / 255)
  const hasAlpha = alpha.some(value => value < 1)
  if (args.alpha === 'mask' && hasAlpha && !alpha.some(value => value >= 0.5)) throw new Error('No visible subject at alpha >= 0.5; use --alpha composite to make a filled background')
  const analysis = args.alpha === 'mask' && hasAlpha ? {
    subjectMaskEvidence: { mask: { width: image.width, height: image.height, values: alpha },
      source: 'alpha', confidence: 1, revision: `input-alpha:${inputSha256}`,
      provenance: [{ origin: 'source', provider: 'input-alpha', version: '1' }] },
  } : undefined
  const options = { canvas: { mode: 'fixed', size: { width: grid, height: grid } }, maxColors, maxCandidates: 1,
    styles: ['faithful'], baseline: 'mvp',
    structure: { valueMode: 'preserve', valueStrength: 0, occupancyMode: analysis ? 'subject-shape' : 'full-frame',
      contours: { external: false, internal: false } } }
  await writeFile(path.join(args.output, 'request.json'), JSON.stringify({ inputFile: path.basename(args.input),
    inputSha256, decodedWidth: image.width, decodedHeight: image.height,
    channels: 4, alphaMode: args.alpha, paletteId: palette.id, paletteVersion: palette.version, options, inventory }, null, 2) + '\n')
  stage = 'generate'
  const result = await createPatternAlgorithm({ clock: () => 0 }).generate({ image, palette, analysis, options })
  const candidate = result.recommended ?? result.bestEffort
  const summary = { status: result.status, generationId: result.generationId, algorithmVersion: candidate?.pattern.metadata.algorithmVersion,
    paletteId: palette.id, paletteVersion: palette.version, inputSize: [image.width, image.height],
    gridSize: candidate ? [candidate.pattern.width, candidate.pattern.height] : null,
    totalBeads: candidate?.pattern.cells.length, materials: candidate?.materialCounts,
    rejectionReasons: candidate?.rejectionReasons, inventoryShortfalls: candidate?.inventoryShortfalls ?? [] }
  if (!candidate || !candidate.valid || result.status !== 'success') {
    await writeFile(path.join(args.output, 'diagnostics.json'), JSON.stringify(summary, null, 2) + '\n')
    console.error(JSON.stringify(summary, null, 2)); process.exitCode = 2
  } else {
    stage = 'export'
    const doc = createPatternDocument(candidate.pattern)
    const csv = patternMaterialsCsv(candidate.pattern)
    const check = checkPatternDocument(doc, { inventory, materialCounts: candidate.materialCounts })
    const csvCheck = checkMaterialsCsv(doc, csv)
    if (!check.ok || !csvCheck.ok) throw new Error([...check.errors, ...csvCheck.errors].join('; '))
    const preview = new Uint8Array(doc.width * doc.height * 4)
    doc.grid.forEach((index, cell) => { if (index !== -1) preview.set([...doc.colors[index].rgb, 255], cell * 4) })
    await writeFile(path.join(args.output, 'pattern.json'), JSON.stringify(doc, null, 2) + '\n')
    await writeFile(path.join(args.output, 'materials.csv'), csv)
    await writeFile(path.join(args.output, 'pattern.svg'), patternSvg(candidate.pattern))
    await sharp(preview, { raw: { width: doc.width, height: doc.height, channels: 4 } })
      .resize({ width: doc.width * 16, height: doc.height * 16, kernel: 'nearest' }).png().toFile(path.join(args.output, 'preview.png'))
    // Reopen exported bytes; verify the files a caller will actually receive.
    stage = 'verify'
    const reopened = JSON.parse(await readFile(path.join(args.output, 'pattern.json'), 'utf8'))
    const finalCheck = checkPatternDocument(reopened, { inventory, materialCounts: candidate.materialCounts })
    const reopenedCsv = checkMaterialsCsv(reopened, await readFile(path.join(args.output, 'materials.csv'), 'utf8'))
    const png = await sharp(path.join(args.output, 'preview.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const pngCheck = checkPreviewPixels(reopened, { width: png.info.width, height: png.info.height, data: png.data })
    const svgCheck = checkPatternSvg(reopened, await readFile(path.join(args.output, 'pattern.svg'), 'utf8'))
    const errors = [...finalCheck.errors, ...reopenedCsv.errors, ...pngCheck.errors, ...svgCheck.errors]
    if (errors.length) throw new Error(errors.join('; '))
    await writeFile(path.join(args.output, 'checks.json'), JSON.stringify({ ...finalCheck, csv: reopenedCsv,
      png: pngCheck, svg: svgCheck, summary }, null, 2) + '\n')
    console.log(JSON.stringify(summary, null, 2))
  }
} catch (error) {
  await clearSuccessFiles()
  const diagnostics = { status: 'failed', stage, error: error.message }
  await writeFile(path.join(args.output, 'diagnostics.json'), JSON.stringify(diagnostics, null, 2) + '\n')
  console.error(JSON.stringify(diagnostics, null, 2))
  process.exitCode = 1
}
