import { expect, test } from '@playwright/test'

test('selects bundled examples and preserves the cat mask and custom upload flow', async ({ page }) => {
  test.setTimeout(240_000)
  await page.goto('/apps/demo/')
  await expect(page.locator('#sampleGallery button')).toHaveCount(20)
  await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 60_000 })
  await page.locator('[data-size="32"]').click()
  await page.locator('[data-refinement="fast"]').click()
  await page.locator('#sampleExpand').click()
  await expect(page.locator('#sampleExpand')).toHaveAttribute('aria-expanded', 'true')
  let previousPreview = await page.locator('#sourcePreview').evaluate(canvas => canvas.toDataURL())
  for (const id of ["round_4_147", "round_2_154", "round_4_102", "round_2_083", "round_3_013", "round_3_194", "round_4_177", "round_2_149", "round_3_109", "round_2_042", "round_4_170", "round_3_137", "round_4_125", "round_4_184", "round_4_030", "round_2_216", "round_4_237", "round_2_136", "round_2_160"]) {
    await page.locator(`[data-sample-id="${id}"]`).click()
    await expect(page.locator('#fileName')).toHaveText(`${id}.webp`)
    await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 30_000 })
    await expect(page.locator(`[data-sample-id="${id}"]`)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.candidate').first()).toBeVisible()
    const preview = await page.locator('#sourcePreview').evaluate(canvas => canvas.toDataURL())
    expect(preview).not.toBe(previousPreview)
    await expect(page.locator('#sampleCredit a')).toHaveCount(2)
    previousPreview = preview
  }
  await page.locator('[data-sample-id="photo-cat"]').click()
  await expect(page.locator('#fileName')).toHaveText('sample-cat.png')
  await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 30_000 })
  // The fixture may choose a neural route; deterministic analysis must retain the bundled mask.
  await page.locator('#modelRouteSelect').selectOption('deterministic')
  await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 30_000 })
  await expect(page.locator('#analysisSource')).toContainText('预计算 AI 主体')
  await page.locator('#fileInput').setInputFiles('apps/demo/assets/repository-samples/round_4_147.webp')
  await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 30_000 })
  await expect(page.locator('#sampleGallery button[aria-pressed="true"]')).toHaveCount(0)
  await expect(page.locator('#fileName')).toHaveText('round_4_147.webp')
  await page.locator('#exportFormat').selectOption('png')
  await expect(page.locator('#downloadButton')).toBeEnabled({ timeout: 30_000 })
  const download = page.waitForEvent('download')
  await page.locator('#downloadButton').click()
  expect((await download).suggestedFilename()).toMatch(/\.png$/)
})

test('locks image selection during loading and restores the current image after a failed fetch', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/apps/demo/')
  await expect(page.locator('#generateButton')).toBeEnabled({ timeout: 60_000 })
  const initialName = await page.locator('#fileName').textContent()
  let release
  const gate = new Promise(resolve => { release = resolve })
  await page.route('**/assets/repository-samples/round_4_147.webp', async route => {
    await gate
    await route.fulfill({ status: 503, body: 'temporary fixture failure' })
  })
  await page.locator('[data-sample-id="round_4_147"]').click()
  await expect(page.locator('#sampleGallery button:enabled')).toHaveCount(0)
  await expect(page.locator('#fileInput')).toBeDisabled()
  release()
  await expect(page.locator('#sampleGalleryStatus')).toContainText('加载失败')
  await expect(page.locator('#fileName')).toHaveText(initialName)
  await expect(page.locator('[data-sample-id="photo-cat"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#fileInput')).toBeEnabled()
  await expect(page.locator('#sampleGallery button:enabled')).toHaveCount(20)
})
