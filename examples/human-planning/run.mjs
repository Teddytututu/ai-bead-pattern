import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import {
  createPatternAlgorithm, createPatternDocument, patternMaterialsCsv, patternSvg,
} from '../../packages/pattern-core/dist/index.js'
import {
  AIProviderRegistry, CompositeImageAnalyzer, HttpVisionProvider, modelManifest,
} from '../../services/ai-gateway/dist/index.js'
import { getPalette } from '../../packages/material-palettes/dist/index.js'

const args = process.argv.slice(2)
if (args.length && (args.length !== 2 || args[0] !== '--output')) {
  throw new Error('Usage: node examples/human-planning/run.mjs [--output directory]')
}
const output = args.length ? resolve(args[1]) : fileURLToPath(new URL('../../output/human-planning/', import.meta.url))
await mkdir(output, { recursive: true })
const json = value => JSON.stringify(value, (_key, item) => ArrayBuffer.isView(item) ? Array.from(item) : item, 2) + '\n'
const save = (name, value) => writeFile(join(output, name), typeof value === 'string' ? value : json(value))

// Deliberately drawn test evidence, not a detector or segmentation prediction.
const width = 32, height = 32
const rgba = new Uint8ClampedArray(width * height * 4)
const masks = Object.fromEntries(['subject', 'ear', 'torso', 'eye'].map(label => [label, new Uint8Array(width * height)]))
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  const cell = y * width + x
  const body = ((x - 16) / 11) ** 2 + ((y - 14) / 8) ** 2 <= 1
  const ear = (x >= 6 && x <= 9 && y >= 1 && y <= 9) || (x >= 21 && x <= 24 && y >= 2 && y <= 9)
  const hole = x >= 14 && x <= 16 && y >= 15 && y <= 17
  const eye = (x === 10 || x === 21) && y === 11
  masks.subject[cell] = Number((body || ear) && !hole)
  masks.ear[cell] = Number(ear)
  masks.torso[cell] = Number(body && !ear && !hole)
  masks.eye[cell] = Number(eye)
  const rgb = !masks.subject[cell] ? [237, 237, 237] : eye ? [34, 42, 63]
    : ear ? [125, 143, 187] : x < 13 ? [151, 180, 218] : x > 19 ? [69, 109, 168] : [108, 151, 205]
  rgba.set([...rgb, 255], cell * 4)
}
const image = { width, height, data: rgba }
await sharp(Buffer.from(rgba), { raw: { width, height, channels: 4 } }).png().toFile(join(output, 'input.png'))

// SAM's uncompressed COCO RLE is column-major; the core expects row-major masks.
function maskWire(values) {
  const counts = []
  let previous = 0, count = 0
  for (let x = 0; x < width; x++) for (let y = 0; y < height; y++) {
    const value = values[y * width + x]
    if (value === previous) count++
    else { counts.push(count); previous = value; count = 1 }
  }
  counts.push(count)
  return { width, height, rle: { size: [height, width], counts } }
}
const manifest = modelManifest('grounded-sam2-local')
const model = Object.fromEntries(['modelId', 'modelVersion', 'sourceRevision', 'weightRevision'].map(key => [key, manifest[key]]))
const capabilities = ['subject-segmentation', 'edge-thin-structure', 'semantic-parsing', 'keypoints']
const provenance = [{ origin: 'model', provider: 'synthetic-example', model: 'handwritten-mask-fixture', version: '1' }]
const wire = {
  schemaVersion: 'ai-gateway-provider-v1', providerId: manifest.providerId, model, capabilities, confidence: 0.9,
  warnings: ['Synthetic example response: no model was loaded or executed.'],
  analysis: {
    imageType: 'illustration', confidence: 0.9,
    subjectMask: maskWire(masks.subject),
    subjectMaskEvidence: { mask: maskWire(masks.subject), confidence: 0.9, source: 'ai', revision: 'synthetic-example-v1', provenance },
    importanceMap: { width, height, uint8Base64: Buffer.alloc(width * height).toString('base64') },
    semanticRegions: [['subject', 'subject'], ['ear-01', 'ear'], ['torso', 'torso'], ['eye-01', 'eye']].map(([id, label]) => ({
      id: `pet-01:${id}`, label, mask: maskWire(masks[label]), confidence: 0.9,
      importance: label === 'subject' || label === 'eye' ? 1 : 0.9, provenance,
    })),
    landmarks: [{ id: 'pet-01:eye-01', kind: 'eye', x: 10, y: 11, confidence: 0.9, priority: 'hard',
      observationState: 'observed', featureRegionId: 'pet-01:eye-01', carrierRegionId: 'pet-01:subject', provenance }],
    provenance,
  },
}
await save('synthetic-wire.json', wire)
let syntheticFetchCalls = 0
const provider = new HttpVisionProvider({
  manifest, endpoint: 'http://127.0.0.1:7103', healthPath: '/health/grounded',
  // This dependency is replaced completely: no HTTP connection is opened.
  fetch: async (url, options) => {
    syntheticFetchCalls++
    assert.equal(url, 'http://127.0.0.1:7103/v1/analyze')
    assert.equal(options.method, 'POST')
    const contract = JSON.parse(options.body.get('request'))
    assert.deepEqual(contract.model, model)
    const png = Buffer.from(await options.body.get('image').arrayBuffer())
    const info = await sharp(png).metadata()
    assert.equal(info.width, width); assert.equal(info.height, height)
    await save('request-contract.json', contract)
    return Response.json(wire)
  },
})
const registry = new AIProviderRegistry()
registry.register(provider)
const analyzed = await new CompositeImageAnalyzer(registry).analyze({
  image, route: 'neural-analysis', capabilities, failureMode: 'strict', sourceId: 'human-planning-example',
})
assert.equal(syntheticFetchCalls, 1)
assert.equal(analyzed.contributions[0].status, 'used')
assert.deepEqual(Array.from(analyzed.analysis.subjectMask.values), Array.from(masks.subject))
assert.ok(analyzed.analysis.semanticRegions.some(region => region.label === 'eye'))
await save('analysis.json', analyzed.analysis)

const palette = await getPalette('perler-123')
const algorithm = createPatternAlgorithm({ clock: () => 0 })
const baseOptions = {
  canvas: { mode: 'fixed', size: { width, height } }, styles: ['faithful'], maxColors: 12, maxCandidates: 1,
  structure: { occupancyMode: 'subject-shape', valueMode: 'preserve', valueStrength: 0 },
}
async function generate(contours, analysis = analyzed.analysis) {
  const result = await algorithm.generate({ image, palette, analysis,
    options: { ...baseOptions, structure: { ...baseOptions.structure, contours: { external: contours, internal: contours } } },
  })
  assert.equal(result.status, 'success')
  return result.recommended
}
const on = await generate(true)
const off = await generate(false)
const withoutEye = await generate(true, { ...analyzed.analysis, landmarks: [],
  semanticRegions: analyzed.analysis.semanticRegions.filter(region => region.label !== 'eye'),
})
const docOn = createPatternDocument(on.pattern), docOff = createPatternDocument(off.pattern)
const docWithoutEye = createPatternDocument(withoutEye.pattern)
const colorAt = (doc, cell) => doc.grid[cell] < 0 ? null : doc.colors[doc.grid[cell]].id
const changed = docOn.grid.flatMap((_value, cell) => colorAt(docOn, cell) === colorAt(docOff, cell) ? [] : [cell])
assert.deepEqual(docOn.grid.map((_v, i) => colorAt(docOn, i)), docWithoutEye.grid.map((_v, i) => colorAt(docWithoutEye, i)))
assert.equal(on.generationId, withoutEye.generationId)
assert.equal(on.canvasPlan.featureBudgets.length, 0)
assert.ok(on.structurePlan.regions.some(region => region.sourceRegionId === 'pet-01:ear-01'))
assert.ok(on.structurePlan.regions.some(region => region.sourceRegionId === 'pet-01:torso'))
assert.ok(on.structurePlan.regions.every(region => !region.sourceRegionId?.includes(':eye-')))
assert.equal(on.palettePlan.assignmentMode, 'per-cell')
assert.equal(on.valuePlan.roles.length, 9)

// Independently count final occupancy, not each material color's connectivity.
function occupancy(doc) {
  const seen = new Uint8Array(doc.grid.length)
  let components = 0, holes = 0
  for (let start = 0; start < doc.grid.length; start++) {
    if (seen[start]) continue
    const active = doc.grid[start] >= 0, queue = [start]
    seen[start] = 1
    let border = false
    for (const cell of queue) {
      const x = cell % doc.width, y = Math.floor(cell / doc.width)
      border ||= x === 0 || y === 0 || x === doc.width - 1 || y === doc.height - 1
      for (const [nx, ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
        if (nx < 0 || ny < 0 || nx >= doc.width || ny >= doc.height) continue
        const next = ny * doc.width + nx
        if (!seen[next] && (doc.grid[next] >= 0) === active) { seen[next] = 1; queue.push(next) }
      }
    }
    if (active) components++
    else if (!border) holes++
  }
  return { components, holes }
}
for (const doc of [docOn, docOff]) {
  assert.equal(doc.totalBeads, 323)
  assert.deepEqual(occupancy(doc), { components: 1, holes: 1 })
}
assert.equal(changed.length, 98)
async function exportPattern(name, candidate, doc) {
  await save(`${name}.json`, doc)
  await save(`${name}.csv`, patternMaterialsCsv(candidate.pattern))
  await save(`${name}.svg`, patternSvg(candidate.pattern))
  const pixels = Buffer.alloc(doc.width * doc.height * 4)
  doc.grid.forEach((value, cell) => { if (value >= 0) pixels.set([...doc.colors[value].rgb, 255], cell * 4) })
  await sharp(pixels, { raw: { width: doc.width, height: doc.height, channels: 4 } })
    .resize(doc.width * 8, doc.height * 8, { kernel: 'nearest' }).png().toFile(join(output, `${name}-preview.png`))
}
await exportPattern('contours-on', on, docOn)
await exportPattern('contours-off', off, docOff)
const summary = {
  algorithmVersion: algorithm.version, paletteId: palette.id, paletteVersion: palette.version,
  modelCalls: 0, networkCalls: 0, syntheticFetchCalls, manifestIdentity: model,
  inputSize: { width, height }, subjectPixels: masks.subject.reduce((sum, value) => sum + value, 0),
  inputSemanticLabels: analyzed.analysis.semanticRegions.map(region => region.label),
  retainedSourceRegionIds: [...new Set(on.structurePlan.regions.map(region => region.sourceRegionId))],
  explicitEyeEvidenceIgnored: true, importanceMapNotice: 'The general importance map is zero here; nonzero maps can still influence source sampling.',
  assignmentMode: on.palettePlan.assignmentMode, valueRoles: on.valuePlan.roles,
  contoursOn: { beads: docOn.totalBeads, colors: docOn.materials.length, occupancy: occupancy(docOn), diagnostics: on.contourPlan.diagnostics },
  contoursOff: { beads: docOff.totalBeads, colors: docOff.materials.length, occupancy: occupancy(docOff) },
  changedCells: changed.length, changedCellIndices: changed,
  interpretation: 'Contour switches changed final material assignments. This count is not the number of contour pixels or a quality score.',
}
await save('summary.json', summary)
console.log(JSON.stringify({ output, algorithmVersion: algorithm.version, beads: docOn.totalBeads, changedCells: changed.length, modelCalls: 0, networkCalls: 0 }))
