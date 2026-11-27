import { expect, test } from '@playwright/test'

for (const outcome of ['success', 'failure']) {
  test(`switches source while generating and ignores a late ${outcome}`, async ({ page }) => {
    test.setTimeout(120_000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/apps/demo/')
    await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 60_000 })
    await page.locator('[data-size="32"]').click()
    await page.locator('[data-refinement="fast"]').click()
    let release
    const gate = new Promise(resolve => { release = resolve })
    let started = false
    let delivered = false
    await page.route('**/api/ai/analyze', async route => {
      if (started) return route.continue()
      started = true
      const response = await route.fetch()
      await gate
      try {
        if (outcome === 'failure') await route.fulfill({ status: 500, body: 'late old-image failure' })
        else await route.fulfill({ response })
      } finally { delivered = true }
    })
    try {
      await page.locator('[data-sample-id="round_4_147"]').click()
      await expect.poll(() => started).toBe(true)
      await expect(page.locator('#fileName')).toHaveText('round_4_147.webp')
      await expect(page.locator('#stage')).toHaveAttribute('data-busy', 'true')
      await expect(page.locator('[data-sample-id="round_2_154"]')).toBeEnabled()
      await expect(page.locator('#fileInput')).toBeEnabled()
      await page.locator('[data-sample-id="round_2_154"]').click()
      await expect(page.locator('#fileName')).toHaveText('round_2_154.webp')
      await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 60_000 })
      await expect(page.locator('[data-sample-id="round_2_154"]')).toHaveAttribute('aria-pressed', 'true')
      const snapshot = () => page.evaluate(() => ({
        source: document.querySelector('#sourcePreview').toDataURL(),
        pattern: document.querySelector('#patternCanvas').toDataURL(),
        materials: document.querySelector('#materialList').textContent,
        status: document.querySelector('#status').textContent,
        candidates: document.querySelector('#candidateList').innerHTML,
      }))
      const expected = await snapshot()
      release()
      await expect.poll(() => delivered).toBe(true)
      await page.waitForTimeout(500)
      expect(await snapshot()).toEqual(expected)
      expect(errors).toEqual([])
    } finally { release() }
  })
}

test('allows gallery A to B to upload C while earlier generations are pending', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/apps/demo/')
  await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 60_000 })
  await page.locator('[data-size="32"]').click()
  await page.locator('[data-refinement="fast"]').click()
  let release
  const gate = new Promise(resolve => { release = resolve })
  let pending = 0
  let delivered = 0
  await page.route('**/api/ai/analyze', async route => {
    if (pending >= 2) return route.continue()
    pending += 1
    await gate
    try { await route.fulfill({ status: 500, body: 'superseded image' }) }
    finally { delivered += 1 }
  })
  try {
    await page.locator('[data-sample-id="round_4_147"]').click()
    await expect.poll(() => pending).toBe(1)
    await page.locator('[data-sample-id="round_2_154"]').click()
    await expect.poll(() => pending).toBe(2)
    await expect(page.locator('#stage')).toHaveAttribute('data-busy', 'true')
    await expect(page.locator('.candidate')).toHaveCount(0)
    await expect(page.locator('#downloadButton')).toBeDisabled()
    await page.locator('#fileInput').setInputFiles('apps/demo/assets/repository-samples/round_4_102.webp')
    await expect(page.locator('#fileName')).toHaveText('round_4_102.webp')
    await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 60_000 })
    await expect(page.locator('#sampleGallery button[aria-pressed="true"]')).toHaveCount(0)
    await expect(page.locator('#downloadButton')).toBeEnabled()
    const pattern = await page.locator('#patternCanvas').evaluate(canvas => canvas.toDataURL())
    release()
    await expect.poll(() => delivered).toBe(2)
    await page.waitForTimeout(500)
    expect(await page.locator('#patternCanvas').evaluate(canvas => canvas.toDataURL())).toBe(pattern)
    await expect(page.locator('#status')).not.toHaveAttribute('data-state', 'error')
  } finally { release() }
})
