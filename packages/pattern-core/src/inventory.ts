import type { MaterialCount, MaterialInventory } from './types.js'

export interface InventoryShortfall {
  colorId: string
  required: number
  available: number
  missing: number
}

/** Check final occupied cells. Omitted stock entries mean unrestricted stock. */
export function findInventoryShortfalls(
  counts: readonly MaterialCount[],
  inventory: MaterialInventory | undefined,
): readonly InventoryShortfall[] {
  if (inventory === undefined) return []
  return counts.flatMap(({ colorId, count }) => {
    const available = inventory[colorId]
    return available !== undefined && count > available
      ? [{ colorId, required: count, available, missing: count - available }]
      : []
  }).sort((a, b) => a.colorId.localeCompare(b.colorId))
}
