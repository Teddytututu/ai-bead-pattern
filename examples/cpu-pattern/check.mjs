import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

/** Independent recount of the portable document. No model, server or image decoder. */
export function checkPatternDocument(doc, { inventory, materialCounts } = {}) {
  const errors = []
  const fail = message => errors.push(message)
  if (!doc || typeof doc !== 'object' || doc.schema !== 'bead-pattern-document-v1') {
    return { ok: false, errors: ['Unsupported pattern document'], summary: null }
  }
  const { width, height } = doc
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width * height > 9216) fail('Invalid dimensions')
  if (!Array.isArray(doc.colors) || !Array.isArray(doc.grid) || !Array.isArray(doc.materials)) {
    return { ok: false, errors: [...errors, 'colors, grid and materials must be arrays'], summary: null }
  }
  if (doc.grid.length !== width * height) fail('Grid length differs from width × height')
  const ids = new Set(), codes = new Set(), counts = new Map()
  for (const color of doc.colors) {
    if (!color || typeof color.id !== 'string' || !color.id.trim() || ids.has(color.id)) { fail('Invalid or repeated color id'); continue }
    ids.add(color.id)
    const code = color.code ?? color.id
    if (typeof code === 'string' && /[\t\r\n]/.test(code)) fail('Printed code must be a single line without tabs')
    const printedCode = typeof code === 'string' ? code.replace(/ +/g, ' ').trim() : ''
    if (!printedCode || codes.has(printedCode)) fail('Invalid or repeated printed code')
    codes.add(printedCode)
    if (!Array.isArray(color.rgb) || color.rgb.length !== 3 || !color.rgb.every(v => Number.isInteger(v) && v >= 0 && v <= 255)) {
      fail(`Invalid RGB: ${color.id}`)
    } else {
      const expected = '#' + color.rgb.map(v => v.toString(16).padStart(2, '0')).join('')
      if (typeof color.hex !== 'string' || color.hex.toLowerCase() !== expected) fail(`HEX/RGB mismatch: ${color.id}`)
    }
  }
  for (const index of doc.grid) {
    if (!Number.isInteger(index) || index < -1 || index >= doc.colors.length) { fail(`Invalid grid index: ${index}`); continue }
    if (index !== -1) {
      const id = doc.colors[index]?.id
      counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }
  const totalBeads = [...counts.values()].reduce((sum, count) => sum + count, 0)
  if (doc.totalBeads !== totalBeads) fail('totalBeads differs from occupied grid cells')
  if (doc.metadata?.totalBeads !== totalBeads) fail('metadata.totalBeads differs from occupied grid cells')
  for (const name of ['paletteId', 'paletteVersion']) {
    if (typeof doc[name] !== 'string' || !doc[name]) fail(`Missing ${name}`)
    if (doc.metadata?.[name] !== undefined && doc.metadata[name] !== doc[name]) fail(`Conflicting ${name}`)
  }
  const inspectCounts = (entries, label) => {
    const seen = new Set()
    for (const entry of entries) {
      if (!entry || seen.has(entry.colorId) || !counts.has(entry.colorId) || entry.count !== counts.get(entry.colorId)) fail(`${label} mismatch: ${entry?.colorId}`)
      seen.add(entry?.colorId)
    }
    if (seen.size !== counts.size) fail(`${label} does not cover each used color once`)
  }
  inspectCounts(doc.materials, 'Materials')
  if (materialCounts !== undefined) inspectCounts(materialCounts, 'Candidate materialCounts')
  for (const material of doc.materials) {
    const color = doc.colors.find(entry => entry?.id === material?.colorId)
    if (!color || material.code !== (color.code ?? color.id) || material.hex !== color.hex) fail(`Material color identity mismatch: ${material?.colorId}`)
  }
  if (inventory !== undefined) {
    if (!inventory || typeof inventory !== 'object' || Array.isArray(inventory)) fail('Inventory must be an object')
    else for (const [id, stock] of Object.entries(inventory)) {
      if (!Number.isInteger(stock) || stock < 0) fail(`Invalid stock: ${id}`)
      if ((counts.get(id) ?? 0) > stock) fail(`Inventory exceeded: ${id}; required ${counts.get(id)}, available ${stock}`)
    }
  }
  return { ok: errors.length === 0, errors, summary: { width, height, totalBeads, emptyCells: doc.grid.length - totalBeads, usedColors: counts.size } }
}

export function parseCsv(text) {
  const rows = [], row = []
  let field = '', quoted = false
  text = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++ }
      else quoted = !quoted
    } else if (!quoted && (c === ',' || c === '\n' || c === '\r')) {
      row.push(field); field = ''
      if (c !== ',') {
        if (c === '\r' && text[i + 1] === '\n') i++
        if (row.length > 1 || row[0] !== '') rows.push([...row])
        row.length = 0
      }
    } else field += c
  }
  if (quoted) throw new Error('Unclosed CSV quote')
  if (field || row.length) { row.push(field); rows.push([...row]) }
  return rows
}

export function checkMaterialsCsv(doc, csv) {
  const rows = parseCsv(csv)
  const expectedHeader = ['brand', 'paletteId', 'paletteVersion', 'code', 'hex', 'count']
  const csvText = value => /^[=+@\-\t\r]/.test(String(value)) ? `'${value}` : String(value)
  const expected = [expectedHeader, ...doc.materials.map(m => [doc.brand, doc.paletteId, doc.paletteVersion, m.code, m.hex, m.count].map(csvText))]
  return { ok: JSON.stringify(rows) === JSON.stringify(expected), errors: JSON.stringify(rows) === JSON.stringify(expected) ? [] : ['CSV rows differ from document materials'] }
}

/** Check decoded RGBA bytes of this example's integer-scaled PNG. */
export function checkPreviewPixels(doc, preview, scale = 16) {
  if (!Number.isInteger(scale) || scale < 1 || preview.width !== doc.width * scale
    || preview.height !== doc.height * scale || preview.data.length !== preview.width * preview.height * 4) {
    return { ok: false, errors: ['Preview dimensions or RGBA length differ from the document'] }
  }
  for (let pixel = 0; pixel < preview.width * preview.height; pixel++) {
    const x = Math.floor((pixel % preview.width) / scale), y = Math.floor(pixel / preview.width / scale)
    const color = doc.colors[doc.grid[y * doc.width + x]]
    const expected = color ? [...color.rgb, 255] : [0, 0, 0, 0]
    if (expected.some((value, channel) => preview.data[pixel * 4 + channel] !== value)) {
      return { ok: false, errors: [`Preview pixel ${pixel} differs from grid cell (${x},${y})`] }
    }
  }
  return { ok: true, errors: [], width: preview.width, height: preview.height }
}

/** Verify this repository's SVG grid geometry, fills and printed material codes. */
export function checkPatternSvg(doc, svg) {
  const cells = [...svg.matchAll(/<rect\b[^>]*\bstroke-width="0\.5"[^>]*\/>/g)]
  const attribute = (tag, name) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1]
  if (cells.length !== doc.grid.length) return { ok: false, errors: ['SVG grid cell count differs from the document'] }
  const first = cells[0]?.[0], left = Number(attribute(first, 'x')), top = Number(attribute(first, 'y'))
  const size = Number(attribute(first, 'width'))
  if (!Number.isFinite(left) || !Number.isFinite(top) || !Number.isFinite(size) || size <= 0) {
    return { ok: false, errors: ['SVG grid geometry is invalid'] }
  }
  for (let index = 0; index < cells.length; index++) {
    const tag = cells[index][0], color = doc.colors[doc.grid[index]]
    if (Number(attribute(tag, 'x')) !== left + index % doc.width * size
      || Number(attribute(tag, 'y')) !== top + Math.floor(index / doc.width) * size
      || Number(attribute(tag, 'width')) !== size || Number(attribute(tag, 'height')) !== size
      || attribute(tag, 'fill') !== (color?.hex ?? '#ffffff')) {
      return { ok: false, errors: [`SVG grid cell ${index} differs from the document`] }
    }
  }
  const entities = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&amp;': '&' }
  const decode = text => text.replace(/&(lt|gt|quot|apos|amp);/g, value => entities[value])
  const labels = [...svg.matchAll(/<text\b[^>]*\bfont-size="7"[^>]*>([^<]*)<\/text>/g)]
  const occupied = doc.grid.flatMap((color, cell) => color < 0 ? [] : [cell])
  if (labels.length !== occupied.length) return { ok: false, errors: ['SVG printed code count differs from the document'] }
  const luminance = rgb => rgb.reduce((sum, byte, i) => {
    const value = byte / 255
    return sum + [0.2126, 0.7152, 0.0722][i] * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  }, 0)
  for (let i = 0; i < occupied.length; i++) {
    const cell = occupied[i], color = doc.colors[doc.grid[cell]], label = labels[i]
    if (decode(label[1]) !== (color.code ?? color.id)
      || Number(attribute(label[0], 'x')) !== left + (cell % doc.width + 0.5) * size
      || Number(attribute(label[0], 'y')) !== top + (Math.floor(cell / doc.width) + 0.5) * size + 3) {
      return { ok: false, errors: [`SVG printed code or position differs at grid cell ${cell}`] }
    }
    const ink = attribute(label[0], 'fill') ?? ''
    if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(ink)) return { ok: false, errors: [`SVG printed code color is invalid at grid cell ${cell}`] }
    const hex = ink.length === 4 ? [...ink.slice(1)].map(value => value + value).join('') : ink.slice(1)
    const inkRgb = [0, 2, 4].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16))
    const [low, high] = [luminance(inkRgb), luminance(color.rgb)].sort((a, b) => a - b)
    if ((high + 0.05) / (low + 0.05) < 4.5) {
      return { ok: false, errors: [`SVG printed code contrast is below 4.5 at grid cell ${cell}`] }
    }
  }
  return { ok: true, errors: [], gridCells: cells.length, printedCodes: labels.length }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [file, csvFile, inventoryFile] = process.argv.slice(2)
    if (!file) throw new Error('Usage: node examples/cpu-pattern/check.mjs pattern.json [materials.csv] [inventory.json]')
    const doc = JSON.parse(await readFile(file, 'utf8'))
    const inventory = inventoryFile ? JSON.parse(await readFile(inventoryFile, 'utf8')) : undefined
    const result = checkPatternDocument(doc, { inventory })
    if (csvFile) {
      const csv = checkMaterialsCsv(doc, await readFile(csvFile, 'utf8'))
      result.errors.push(...csv.errors); result.ok &&= csv.ok
    }
    console.log(JSON.stringify(result, null, 2))
    if (!result.ok) process.exitCode = 1
  } catch (error) { console.error(error.message); process.exitCode = 1 }
}
