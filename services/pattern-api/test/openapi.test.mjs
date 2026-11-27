import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

test('openapi.json documents inventory input and inventoryShortfalls candidate output', async () => {
  const raw = await readFile(new URL('../openapi.json', import.meta.url), 'utf8')
  const spec = JSON.parse(raw)
  const schemas = spec.components?.schemas ?? {}

  assert.ok(schemas.InventoryShortfall, 'InventoryShortfall schema should exist')
  assert.deepEqual(
    schemas.InventoryShortfall.required,
    ['colorId', 'required', 'available', 'missing'],
  )
  assert.equal(schemas.InventoryShortfall.properties.required.minimum, 1)
  assert.equal(schemas.InventoryShortfall.properties.available.minimum, 0)
  assert.equal(schemas.InventoryShortfall.properties.missing.minimum, 1)

  assert.ok(schemas.CreateJob?.properties?.inventory, 'CreateJob.inventory should exist')
  assert.equal(schemas.CreateJob.properties.inventory.type, 'object')
  assert.equal(schemas.CreateJob.properties.inventory.additionalProperties.type, 'integer')
  assert.equal(schemas.CreateJob.properties.inventory.additionalProperties.minimum, 0)

  assert.ok(
    schemas.Candidate?.properties?.inventoryShortfalls,
    'Candidate.inventoryShortfalls should exist',
  )
  assert.equal(schemas.Candidate.properties.inventoryShortfalls.type, 'array')
  assert.equal(
    schemas.Candidate.properties.inventoryShortfalls.items.$ref,
    '#/components/schemas/InventoryShortfall',
  )
})
