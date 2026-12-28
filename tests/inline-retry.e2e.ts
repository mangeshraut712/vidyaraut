import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('a slow inline load keeps both recovery actions inside the mobile card', async ({ app, browser, screen }) => {
  await browser.setViewport({ width: 320, height: 780 });
  let release!: () => void;
  const hold = new Promise<void>(resolve => { release = resolve; });
  let requests = 0;
  await browser.route('https://marathigames.in/**', async route => {
    if (++requests === 1) await hold;
    await route.fulfill({ body: '<p>Fixture loaded</p>' });
  });
  await app.open('/vidyaraut/en/');
  await screen.getByRole('button', 'Load Crossword Inline').tap();
  const retry = screen.getByRole('button', 'Retry inline load');
  try {
    await expect(retry).toBeVisible({ timeout: 15000 });
    expect(await browser.evaluate(() => {
      const frame = document.querySelector('iframe[title="Marathi Crossword Game"]')!;
      const area = frame.getBoundingClientRect();
      const controls = frame.parentElement!.querySelectorAll('button, a');
      return Array.from(controls).map(control => {
        const box = control.getBoundingClientRect();
        return box.top >= area.top && box.bottom <= area.bottom &&
          box.left >= area.left && box.right <= area.right;
      });
    })).toEqual([true, true]);
    await retry.tap();
    await expect.poll(() => requests).toBe(2);
  } finally {
    release();
  }
});
