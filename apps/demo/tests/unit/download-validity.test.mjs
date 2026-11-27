import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createContext, runInContext } from 'node:vm'
import { test } from 'node:test'
import { createPatternAlgorithm } from '../../../../packages/pattern-core/dist/index.js'

// Execute the real inline event functions with a minimal DOM substitute. The
// valid and invalid candidates are produced by the actual CPU algorithm.
const pixels = new Uint8ClampedArray(96 * 96 * 4)
for (let i = 0; i < 96 * 96; i++) pixels.set([240, 190, 160, 255], i * 4)
for (const x of [42, 44]) pixels.set([0, 0, 0, 255], (34 * 96 + x) * 4)
const result = await createPatternAlgorithm({ clock: () => 123 }).generate({
  image: { width: 96, height: 96, data: pixels },
  palette: { id: 'paired-marks', name: 'Paired marks', colors: [
    { id: 'black', name: 'Black', hex: '#000000', rgb: [0, 0, 0] },
    { id: 'skin', name: 'Skin', hex: '#f0bea0', rgb: [240, 190, 160] },
  ] },
  analysis: { confidence: 1, landmarks: [
    { id: 'left-mark', kind: 'identity-mark', x: 42, y: 34, confidence: 1, priority: 'hard', symmetryGroup: 'marks' },
    { id: 'right-mark', kind: 'identity-mark', x: 44, y: 34, confidence: 1, priority: 'hard', symmetryGroup: 'marks' },
  ] },
  options: { canvas: { mode: 'auto', candidates: [{ width: 32, height: 32 }, { width: 48, height: 48 }, { width: 64, height: 64 }] },
    maxColors: 2, maxCandidates: 3, styles: ['faithful'], optimization: { minRegionSize: 1 } },
})
assert.equal(result.status, 'success')
const valid = result.recommended
const invalid = result.alternatives.find(candidate => !candidate.valid)
assert.ok(valid?.valid && invalid)

const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8')
function sourceFunction(name) {
  const start = html.indexOf(`function ${name}(`)
  const end = html.indexOf('\n    }', start)
  assert.ok(start >= 0 && end > start, `Missing actual demo handler ${name}`)
  return html.slice(start, end + '\n    }'.length)
}
function ui({ shortfalls = [], accepted = false } = {}) {
  const exported = []
  const state = createContext({
    candidates: [valid, invalid], selectedCandidate: valid, activePreferencePair: undefined,
    elements: { downloadButton: { disabled: false }, stage: { dataset: { busy: 'false' } },
      candidateList: { querySelectorAll: () => [] } },
    renderPattern() {}, renderMaterials() {}, refreshAnalysisDebugViewer() {}, renderPreferencePanel() {}, setStatus() {},
    computeCurrentShortfalls: () => shortfalls,
    document: { querySelector: () => ({ value: 'json', checked: accepted, focus() {} }) },
    downloadPatternFile: async pattern => { exported.push(pattern) },
  })
  runInContext(`${sourceFunction('selectCandidate')}\nasync ${sourceFunction('downloadPattern')}`, state)
  return { state, exported }
}

test('a successful batch cannot export its invalid selected alternative', async () => {
  const { state, exported } = ui()
  state.selectCandidate(invalid.id)
  await state.downloadPattern()
  assert.deepEqual({ disabled: state.elements.downloadButton.disabled, downloaded: exported.length },
    { disabled: true, downloaded: 0 })
})

test('a valid selected candidate stays downloadable after visiting an invalid one', async () => {
  const { state, exported } = ui()
  state.selectCandidate(invalid.id)
  state.selectCandidate(valid.id)
  await state.downloadPattern()
  assert.equal(state.elements.downloadButton.disabled, false)
  assert.deepEqual(exported, [valid.pattern])
})

test('candidate selection keeps exports blocked during generation', async () => {
  const { state, exported } = ui()
  state.elements.stage.dataset.busy = 'true'
  state.elements.downloadButton.disabled = true
  state.selectCandidate(valid.id)
  await state.downloadPattern()
  assert.equal(state.elements.downloadButton.disabled, true)
  assert.equal(exported.length, 0)
})

test('the download handler checks candidate validity independently of button state', async () => {
  const { state, exported } = ui()
  state.selectCandidate(invalid.id)
  state.elements.downloadButton.disabled = false
  await state.downloadPattern()
  assert.equal(exported.length, 0)
})


test('stock shortfalls require explicit export acceptance', async () => {
  const blocked = ui({ shortfalls: [{ id: 'black', missing: 2 }] })
  await blocked.state.downloadPattern()
  assert.equal(blocked.exported.length, 0)
  const accepted = ui({ shortfalls: [{ id: 'black', missing: 2 }], accepted: true })
  await accepted.state.downloadPattern()
  assert.deepEqual(accepted.exported, [valid.pattern])
})
