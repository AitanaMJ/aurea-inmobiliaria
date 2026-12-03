// Capturas de revisión visual. Uso: node scripts/shoot.mjs <ruta> [anchos...]
// Las fotos de Unsplash se reemplazan por placeholders tonales (el entorno de
// desarrollo puede no tener acceso a la red); la composición se ve igual.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const base = process.env.BASE ?? 'http://localhost:4173'
const [path = '/', ...ws] = process.argv.slice(2)
const widths = ws.length ? ws.map(Number) : [1440, 768, 390]
const out = '.taste-skill/shots'
mkdirSync(out, { recursive: true })

const tones = ['#5d6650', '#8a8270', '#3f4a3c', '#a69a83', '#6f7563', '#4b5446', '#b8ab92', '#7a7262']
const placeholder = (url) => {
  let h = 0
  for (const c of url) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const a = tones[h % tones.length]
  const b = tones[(h >> 3) % tones.length]
  const y = 45 + (h % 25)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" preserveAspectRatio="none"><rect width="160" height="100" fill="${a}"/><rect y="${y}" width="160" height="${100 - y}" fill="${b}"/><rect x="${20 + (h % 60)}" y="${y - 22}" width="54" height="22" fill="#e9e3d6" opacity=".55"/></svg>`
}

const browser = await chromium.launch({ channel: 'chrome' })
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: w < 500 ? 844 : w < 1000 ? 1024 : 900 }, deviceScaleFactor: 1 })
  await page.route(/images\.unsplash\.com|openstreetmap\.org/, (r) => r.fulfill({ contentType: 'image/svg+xml', body: placeholder(r.request().url()) }))
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
  page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()))
  await page.goto(base + path, { waitUntil: 'networkidle' })
  // Recorrer la página para disparar las entradas
  const h = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < h; y += 500) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await page.waitForTimeout(120)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(1500)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  const name = `${out}/${path.replace(/[^\w]+/g, '_') || 'home'}-${w}.png`
  await page.screenshot({ path: name, fullPage: true })
  console.log(name, 'overflowX:', overflow)
  await page.close()
}
await browser.close()
