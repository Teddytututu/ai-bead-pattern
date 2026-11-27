import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fixtures, createFixture, countSmallComponents, summarizePattern, comparisonOptions } from '../../src/portfolio-data.mjs'
import { createPatternAlgorithm, createPatternDocument } from '../../../../packages/pattern-core/dist/index.js'
import { getPalette } from '../../../../packages/material-palettes/dist/index.js'

test('six named synthetic inputs are reproducible and distinct', () => {
  assert.equal(fixtures.length, 6)
  assert.equal(new Set(fixtures.map(f => f.id)).size, 6)
  for (const f of fixtures) {
    const a = createFixture(f.id), b = createFixture(f.id)
    assert.deepEqual(a, b)
    assert.equal(a.data.length, a.width * a.height * 4)
    assert.match(f.license, /CC0/)
  }
  assert.throws(() => createFixture('missing'), /Unknown fixture/)
})

test('small-component counts use four-neighbour connectivity and exclude empty cells', () => {
  assert.equal(countSmallComponents(['a','b',null,'b','a',null], 3, 2), 4)
  assert.equal(countSmallComponents(['a','a','a',null,'b',null], 3, 2), 1)
})

test('both routes retain deterministic output and exact exported quantities for every fixture', async () => {
  const palette = await getPalette('mard-291')
  for (const fixture of fixtures) {
    for (const baseline of ['a0', 'mvp']) {
      const request = { image: createFixture(fixture.id), palette, options: comparisonOptions(baseline, 16, 8) }
      const generate = () => createPatternAlgorithm({clock: () => 0}).generate(request)
      const first = await generate(), second = await generate()
      const a = first.recommended ?? first.bestEffort
      const b = second.recommended ?? second.bestEffort
      assert.ok(a, `${fixture.id}/${baseline} has output`)
      assert.deepEqual(a.pattern, b.pattern, `${fixture.id}/${baseline} deterministic`)
      const doc = createPatternDocument(a.pattern), summary = summarizePattern(a.pattern)
      assert.equal(doc.materials.reduce((n, m) => n + m.count, 0), a.pattern.cells.length)
      assert.equal(doc.grid.filter(i => i >= 0).length, doc.totalBeads)
      assert.equal(summary.beads, doc.totalBeads)
      assert.equal(summary.colors, doc.materials.length)
      assert.ok(summary.colors <= 8)
      assert.equal(a.pattern.width, 16)
      assert.equal(a.pattern.height, 16)
    }
  }
})
