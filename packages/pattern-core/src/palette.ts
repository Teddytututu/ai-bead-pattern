import type { MaterialColor, MaterialPalette } from './types.js'

/** Bind physical color identifiers to unambiguous labels and preview colors. */
export function validatePaletteAppearance(colors: readonly MaterialColor[]): void {
  const codes = new Set<string>()
  for (const color of colors) {
    const code = color.code ?? color.id
    if (typeof code !== 'string' || code.trim().length === 0) throw new RangeError('Palette display code is required')
    if (/[\t\r\n]/.test(code)) throw new RangeError('Palette display code must be a single line without tabs')
    // SVG collapses ordinary spaces, so these variants print the same label.
    const printedCode = code.replace(/ +/g, ' ').trim()
    if (codes.has(printedCode)) throw new RangeError('Palette display codes must be unique')
    codes.add(printedCode)
    if (color.rgb.length !== 3 || !color.rgb.every(value => Number.isInteger(value) && value >= 0 && value <= 255)) {
      throw new RangeError(`Palette color ${color.id} must contain three sRGB bytes`)
    }
    const hex = `#${color.rgb.map(value => value.toString(16).padStart(2, '0')).join('')}`
    if (typeof color.hex !== 'string' || color.hex.toLowerCase() !== hex) {
      throw new RangeError(`Palette color ${color.id} HEX/RGB mismatch`)
    }
  }
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value !== null && typeof value === 'object') {
    return `{${Object.entries(value).filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
      .map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`
  }
  return JSON.stringify(value)
}

/** Catalog identity excludes per-request stock and substitution constraints. */
export async function createPaletteVersion(palette: MaterialPalette): Promise<string> {
  const content = canonical({
    id: palette.id, name: palette.name, brand: palette.brand,
    rgbKind: palette.rgbKind, source: palette.source, colors: palette.colors,
  })
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(content))
  return `sha256:${Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, '0')).join('')}`
}
