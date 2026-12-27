import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

for (const width of [320, 1280]) {
  test(`enlarged navigation keeps the menu and language choices reachable at ${width}px`, async ({ app, browser, screen }) => {
    await browser.setViewport({ width, height: 740 });
    await app.open('/vidyaraut/mr/');
    await expect(screen.getByRole('button', 'Toggle chat')).toBeVisible();
    await browser.evaluate(() => { document.documentElement.style.fontSize = '32px'; return true; });
    const menu = screen.getByRole('button', 'Toggle menu');
    await expect(menu).toBeVisible();
    await expect.poll(() => browser.evaluate(() => {
      const box = document.querySelector('nav button[aria-label="Toggle menu"]')!.getBoundingClientRect();
      return box.width > 0 && box.right <= innerWidth;
    })).toBe(true);
    await menu.press('Enter');
    const language = screen.getByRole('button', 'MR');
    await language.focus();
    await expect.poll(() => browser.evaluate(() => {
      const box = document.activeElement!.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return box.top >= 0 && box.bottom <= innerHeight && box.right <= innerWidth && document.activeElement!.contains(hit);
    })).toBe(true);
    await browser.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  });
}

test('text resizing moves focus between open navigation triggers', async ({ app, browser, screen }) => {
  await browser.setViewport({ width: 1280, height: 800 });
  await app.open('/vidyaraut/en/');
  const language = screen.getByRole('button', 'Change language');
  const menu = screen.getByRole('button', 'Toggle menu');
  await language.press('Enter');
  await expect(language).toHaveAttribute('aria-expanded', 'true');
  await browser.evaluate(() => { document.documentElement.style.fontSize = '32px'; return true; });
  await expect.poll(() => browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe('Toggle menu');
  await menu.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await browser.evaluate(() => { document.documentElement.style.fontSize = '16px'; return true; });
  await expect.poll(() => browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe('Change language');
});

test('wide desktop navigation leaves room for enlarged text beside the logo', async ({ app, browser, screen }) => {
  await browser.setViewport({ width: 2560, height: 800 });
  await app.open('/vidyaraut/en/');
  await expect(screen.getByRole('button', 'Toggle chat')).toBeVisible();
  await browser.evaluate(() => { document.documentElement.style.fontSize = '32px'; return true; });
  await expect.poll(() => browser.evaluate(() => {
    const home = document.querySelector('#portfolio-home-link')!;
    const logo = home.querySelector('img')!.getBoundingClientRect();
    const first = home.nextElementSibling!.querySelector('a')!.getBoundingClientRect();
    return logo.width > 0 && first.width > 0 && logo.right <= first.left;
  })).toBe(true);
});
