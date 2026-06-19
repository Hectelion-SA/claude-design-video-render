// render.js — Renders render.html to PNG frames via headless Chromium, driven by window.__seek(t).
// Run from the export root:  node _render/render.js
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer');

// ── CONFIG (per export) ───────────────────────────────────────────────────────
const FPS = 30;
const TOTAL = 20.0;            // = DUR in the source (seconds of animation)
const W = 1080, H = 1080;      // canvas size. Square: 1080x1080. Vertical: 1080x1920.
// ──────────────────────────────────────────────────────────────────────────────

const PAGE = path.resolve(__dirname, '..', 'render.html');
const FRAMES = path.resolve(__dirname, 'frames');

(async () => {
  fs.mkdirSync(FRAMES, { recursive: true });
  for (const f of fs.readdirSync(FRAMES)) fs.unlinkSync(path.join(FRAMES, f));

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--force-color-profile=srgb', '--hide-scrollbars'],
    defaultViewport: { width: W, height: H + 120, deviceScaleFactor: 1 }, // +120px for the 44px play bar -> Stage scale 1:1
  });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('PAGE ERROR:', e.message));

  console.log('Loading', PAGE);
  await page.goto(pathToFileURL(PAGE).href, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction('typeof window.__seek === "function"', { timeout: 60000 });
  await page.waitForSelector('[data-capture-canvas]', { timeout: 60000 });
  await page.evaluate(async () => { await document.fonts.ready; });
  await new Promise(r => setTimeout(r, 800));

  const canvas = await page.$('[data-capture-canvas]');
  const box = await canvas.boundingBox();
  console.log('canvas', box.width + 'x' + box.height);

  const totalFrames = Math.round(TOTAL * FPS);
  console.log(`Rendering ${totalFrames} frames @ ${FPS}fps (${W}x${H})...`);
  const t0 = Date.now();
  for (let i = 0; i < totalFrames; i++) {
    const t = Math.min(i / FPS, TOTAL - 0.0001);
    await page.evaluate((tt) => {
      window.__seek(tt);
      return new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
    }, t);
    await canvas.screenshot({ path: path.join(FRAMES, `frame_${String(i).padStart(5, '0')}.png`) });
    if (i % 60 === 0 || i === totalFrames - 1) {
      const pct = (((i + 1) / totalFrames) * 100).toFixed(1);
      console.log(`  frame ${i + 1}/${totalFrames}  (${pct}%)  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  await browser.close();
  console.log('Frames done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
})().catch(e => { console.error(e); process.exit(1); });
