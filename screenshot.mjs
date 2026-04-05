import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const puppeteer = require('C:/Users/J0mn1/AppData/Local/Temp/puppeteer-test/node_modules/puppeteer');
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotsDir = path.join(__dirname, 'temporary screenshots');

if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function getNextFilename(label) {
  const files = fs.existsSync(screenshotsDir) ? fs.readdirSync(screenshotsDir) : [];
  const nums = files
    .map(f => f.match(/^screenshot-(\d+)/))
    .filter(Boolean)
    .map(m => parseInt(m[1], 10));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return label
    ? `screenshot-${next}-${label}.png`
    : `screenshot-${next}.png`;
}

const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

const browser = await puppeteer.launch({
  executablePath: 'C:/Users/J0mn1/.cache/puppeteer/chrome/win64-146.0.7680.153/chrome-win64/chrome.exe',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 1000));
// Scroll through the page to trigger IntersectionObserver animations
await page.evaluate(async () => {
  const delay = ms => new Promise(r => setTimeout(r, ms));
  const totalHeight = document.body.scrollHeight;
  const step = 400;
  for (let y = 0; y < totalHeight; y += step) {
    window.scrollTo(0, y);
    await delay(60);
  }
  window.scrollTo(0, 0);
  await delay(200);
});
await new Promise(r => setTimeout(r, 600));

const filename = getNextFilename(label);
const filepath = path.join(screenshotsDir, filename);
await page.screenshot({ path: filepath, fullPage: true });

console.log(`Screenshot saved: temporary screenshots/${filename}`);
await browser.close();
