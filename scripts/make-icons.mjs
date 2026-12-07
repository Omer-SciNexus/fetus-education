// Renders the app icons in public/icons/ from the bloom mark in public/favicon.svg.
// Run with `npm run icons` after changing the mark. Uses Playwright's Chromium, which the
// end-to-end tests already install, so no image library is needed.
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const BACKGROUND = '#fbe2d4'
// The mark from favicon.svg (32 x 32 grid). Its bounding box is about x 9-23, y 11-28,
// centred near (16, 19.5).
const MARK = `
  <path d="M16 24c-4-2-7-5.5-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 23 15c0 3.5-3 7-7 9z" fill="#a4532f"/>
  <path d="M16 24v4" stroke="#6f8f68" stroke-width="2" stroke-linecap="round"/>`

/**
 * @param {number} markShare share of the icon height the mark fills
 * @param {'rounded' | 'square'} shape rounded for browsers; square where the OS applies its own mask
 */
function iconSvg(markShare, shape) {
  const scale = (markShare * 100) / 17
  const corner = shape === 'rounded' ? 22 : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <rect width="100" height="100" rx="${corner}" fill="${BACKGROUND}"/>
  <g transform="translate(50 50) scale(${scale}) translate(-16 -19.5)">${MARK}</g>
</svg>`
}

const icons = [
  // Browsers and desktop installs show these as they are.
  { file: 'icon-192.png', size: 192, svg: iconSvg(0.58, 'rounded') },
  { file: 'icon-512.png', size: 512, svg: iconSvg(0.58, 'rounded') },
  // Android crops maskable icons to a circle or squircle: keep the mark inside the
  // central 80% safe zone.
  { file: 'icon-maskable-512.png', size: 512, svg: iconSvg(0.46, 'square') },
  // iOS rounds the corners itself and shows transparency as black, so this is full-bleed.
  { file: 'apple-touch-icon.png', size: 180, svg: iconSvg(0.54, 'square') },
]

const outDir = new URL('../public/icons/', import.meta.url)
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 })
  for (const icon of icons) {
    await page.setViewportSize({ width: icon.size, height: icon.size })
    await page.setContent(
      `<html><head><style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style></head><body>${icon.svg}</body></html>`,
    )
    await page.screenshot({
      path: fileURLToPath(new URL(icon.file, outDir)),
      omitBackground: true,
      clip: { x: 0, y: 0, width: icon.size, height: icon.size },
    })
    console.log(`wrote public/icons/${icon.file}`)
  }
} finally {
  await browser.close()
}
