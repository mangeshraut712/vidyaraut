import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('project dialog links keep keyboard navigation at the destination', async ({ app, browser }) => {
  await app.open('/vidyaraut/en/');
  for (const id of ['project-2', 'contact']) {
    const trigger = browser.locator('#project-2 button[aria-haspopup="dialog"]');
    await trigger.focus();
    await trigger.press('Enter');
    const link = browser.locator('dialog[open] a');
    await link.focus();
    await link.press('Enter');
    await expect.poll(() => browser.evaluate(() => document.activeElement?.id ?? null)).toBe(id);
    await browser.keyboard.press('Tab');
    await expect.poll(() => browser.evaluate(() => document.activeElement?.closest('[id]')?.id ?? null)).toBe(id);
  }
});
