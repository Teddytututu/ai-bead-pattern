import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPatternAlgorithm, createPatternDocument, findInventoryShortfalls,
  type PatternGenerationRequest } from '../src/index.js'

const red = { id: 'red', code: 'R1', name: 'Red', hex: '#ff0000', rgb: [255, 0, 0] as const }
const blue = { id: 'blue', code: 'B1', name: 'Blue', hex: '#0000ff', rgb: [0, 0, 255] as const }
function request(size = 4): PatternGenerationRequest {
  const data = new Uint8ClampedArray(size * size * 4)
  for (let i = 0; i < size * size; i++) data.set([255, 0, 0, 255], i * 4)
  return { image: { width: size, height: size, data },
    palette: { id: 'material-contract', name: 'Material contract', colors: [red, blue] },
    options: { canvas: { mode: 'fixed', size: { width: size, height: size } },
      maxColors: 2, maxCandidates: 1, styles: ['faithful'],
      structure: { valueMode: 'preserve', valueStrength: 0, outlineMode: 'off' },
      optimization: { minRegionSize: 1, isolatedPixelPenalty: 0, stripePenalty: 0,
        aliasPenalty: 0, paletteCoherence: 0, localSearchIterations: 0 } } }
}

test('all sampling routes reject final stock excess without silently recoloring cells', async () => {
  for (const baseline of ['a0', 'a1', 'mvp'] as const) {
    const input = request()
    input.options.baseline = baseline
    const unrestricted = await createPatternAlgorithm({ clock: () => 0 }).generate(input)
    input.palette = { ...input.palette, inventory: { red: 1, blue: 15 } }
    const result = await createPatternAlgorithm({ clock: () => 0 }).generate(input)
    assert.equal(result.status, 'best-effort')
    assert.equal(result.recommended, undefined)
    assert.ok(result.bestEffort)
    assert.equal(result.bestEffort.valid, false)
    assert.ok(result.bestEffort.rejectionReasons.includes('inventory-exceeded'))
    assert.deepEqual(result.bestEffort.inventoryShortfalls,
      [{ colorId: 'red', required: 16, available: 1, missing: 15 }])
    assert.deepEqual(result.bestEffort.pattern.cells, unrestricted.recommended?.pattern.cells)
  }
})

test('the final gate catches cleanup after a stock-feasible per-cell palette plan', async () => {
  const input = request(3)
  input.image.data.set([0, 0, 255, 255], 4 * 4)
  input.palette = { ...input.palette, inventory: { red: 8, blue: 1 } }
  input.analysis = { semanticRegions: [{ id: 'body', label: 'body', confidence: 1,
    mask: { width: 3, height: 3, values: new Float32Array(9).fill(1) } }] }
  input.options.optimization = { ...input.options.optimization, minRegionSize: 2, isolatedPixelPenalty: 1 }
  const result = await createPatternAlgorithm().generate(input)
  assert.ok(result.bestEffort)
  assert.equal(result.bestEffort.palettePlan?.assignmentMode, 'per-cell')
  assert.equal(result.bestEffort.palettePlan?.cellColorIds?.filter(id => id === 'blue').length, 1)
  assert.equal(result.bestEffort.pattern.cells.filter(cell => cell.colorId === 'red').length, 9)
  assert.deepEqual(result.bestEffort.inventoryShortfalls,
    [{ colorId: 'red', required: 9, available: 8, missing: 1 }])
})

test('exact stock and omitted unlimited colors stay valid; zero stock remains excluded', async () => {
  for (const inventory of [{ red: 16, blue: 0 }, { blue: 0 }]) {
    const input = request()
    input.palette = { ...input.palette, inventory }
    const result = await createPatternAlgorithm().generate(input)
    assert.equal(result.status, 'success')
    assert.ok(result.recommended)
    assert.equal(result.recommended.inventoryShortfalls, undefined)
    const doc = createPatternDocument(result.recommended.pattern)
    assert.equal(doc.totalBeads, 16)
    assert.deepEqual(findInventoryShortfalls(doc.materials, inventory), [])
  }
})

test('generation rejects duplicate printed codes, HEX/RGB disagreement and non-byte RGB', async () => {
  for (const [colors, message] of [
    [[red, { ...blue, code: red.code }], /display codes must be unique/],
    [[red, { ...blue, code: ' R1 ' }], /display codes must be unique/],
    [[red, { ...blue, code: 'R\n1' }], /single line without tabs/],
    [[{ ...red, hex: '#0000ff' }], /HEX\/RGB mismatch/],
    [[{ ...red, rgb: [254.5, 0, 0] as const }], /three sRGB bytes/],
  ] as const) {
    const input = request()
    input.palette = { ...input.palette, colors }
    await assert.rejects(() => createPatternAlgorithm().generate(input), message)
  }
})
