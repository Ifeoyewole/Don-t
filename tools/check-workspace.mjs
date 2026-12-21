// Run after npm run build. Fulfil requests from dist without opening a port.
import { chromium, expect } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const origin = 'https://workspace.invalid'
const browser = await chromium.launch({ headless: true })
try {
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  let available = false
  page.on('pageerror', error => errors.push(error.message))
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname === '/api/v1/cv/health') {
      return route.fulfill({ status: available ? 200 : 503, json: { primary_model_ready: false } })
    }
    if (url.pathname.startsWith('/api/')) return route.abort()
    const file = route.request().isNavigationRequest() ? 'index.html' : url.pathname.slice(1)
    const target = path.resolve(dist, file)
    if (!target.startsWith(dist)) return route.abort()
    return route.fulfill({ path: target })
  })
  async function layout(screen) {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (overflow > 1) errors.push(`${screen} at ${width}px overflows by ${overflow}px`)
    }
    console.log('Checked', screen)
  }
  await page.goto(origin)
  const api = page.getByRole('button', { name: /Check connection/ })
  await expect(api).toHaveText('API unavailable')
  await expect(page.locator('.connection-facts')).toContainText('Unconfirmed')
  available = true
  await api.click()
  await expect(api).toHaveText('API online')
  await expect(page.locator('.connection-facts')).toContainText('Unconfirmed')
  await layout('dashboard')
  await page.locator('.cta-new-project').click()
  await page.getByPlaceholder('e.g., Riverside Plot A').fill('Riverside North')
  await layout('project form')
  await page.getByRole('button', { name: 'Save Project' }).click()
  await page.getByRole('heading', { name: 'Manhole Setup' }).waitFor()
  await page.locator('main input').first().fill('MH-001')
  await layout('manhole setup')
  await page.getByRole('button', { name: 'Save Manhole' }).click()
  await page.getByRole('heading', { name: 'Upload Inspection Evidence' }).waitFor()
  await layout('photo upload')
  await page.goto(origin)
  await expect(page.locator('.dashboard-table-row')).toContainText('Riverside North')
  await layout('saved projects')
  await page.getByLabel('Filter projects by name, site or ID').fill('missing-project')
  await expect(page.getByText('No matching projects')).toBeVisible()
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(page.locator('.dashboard-table-row')).toBeVisible()
  expect(errors).toEqual([])
  console.log('Workspace checks passed')
} finally {
  await browser.close()
}
