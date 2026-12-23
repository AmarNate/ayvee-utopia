// Ay-Vee · the app icons (C, the release), drawn by the app's own code (AVHome.icon in js/home.js)
// node tools/scripts/make_icon.cjs   (needs Playwright; writes icons/icon-1024.png, -512, -192, -180)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..', '..');
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(root, 'index.html'));
  await p.waitForTimeout(400);
  for (const px of [1024, 512, 192, 180]) {
    const data = await p.evaluate((n) => window.AVHome.icon(n).toDataURL('image/png'), px);
    fs.writeFileSync(path.join(root, 'icons', 'icon-' + px + '.png'), Buffer.from(data.split(',')[1], 'base64'));
  }
  await b.close();
})();
