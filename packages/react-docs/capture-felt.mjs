import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import puppeteer from 'puppeteer';

const [baseUrl = 'http://localhost:5000', output = 'felt-screenshots'] = process.argv.slice(2);
const themes = [
  { name: 'light', color: 'light', contrast: 'contrast-default', classes: [] },
  { name: 'dark', color: 'dark', contrast: 'contrast-default', classes: ['pf-v6-theme-dark'] },
  { name: 'high-contrast', color: 'light', contrast: 'contrast-high', classes: ['pf-v6-theme-high-contrast'] },
  { name: 'glass', color: 'dark', contrast: 'contrast-glass', classes: ['pf-v6-theme-dark', 'pf-v6-theme-glass'] }
];

await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({ args: process.env.CI ? ['--no-sandbox'] : [] });
try {
  for (const theme of themes) {
    const context = await browser.createBrowserContext();
    try {
      const page = await context.newPage();
      await page.setViewport({ width: 1280, height: 960, deviceScaleFactor: 1 });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await page.evaluateOnNewDocument(({ color, contrast }) => {
        localStorage.setItem('theme-variant-preference', 'theme-felt');
        localStorage.setItem('theme-preference', color);
        localStorage.setItem('contrast-preference', contrast);
      }, theme);
      const examples = [
        { name: 'buttons', route: '/components/button/', selector: '#ws-react-c-button-variant-examples' },
        { name: 'dropdown', route: '/components/menus/dropdown/', selector: '#ws-react-c-dropdown-basic-dropdowns' }
      ];
      for (const { name, route, selector } of examples) {
        await page.goto(new URL(route, baseUrl).href);
        const example = await page.waitForSelector(`${selector}:has(button)`, { visible: true });
        await page.waitForFunction(
          (classes) => classes.every((className) => document.documentElement.classList.contains(className)),
          {},
          ['pf-v6-theme-felt', ...theme.classes]
        );
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await example.screenshot({ path: join(output, `${name}-${theme.name}.png`) });
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
