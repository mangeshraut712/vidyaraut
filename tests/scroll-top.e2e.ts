import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('scrolling to the top returns keyboard navigation to the header', async ({ app, browser }) => {
  await app.open('/vidyaraut/en/');
  await browser.locator('#contact').scrollIntoView();
  const button = browser.locator('button[aria-label="Scroll to top"]');
  await button.focus();
  await button.press('Enter');
  await expect(button).toHaveCount(0);
  await expect.poll(() => browser.evaluate(() => window.scrollY)).toBe(0);
  expect(await browser.evaluate(() => document.activeElement === document.querySelector('nav a'))).toBe(true);
  await browser.keyboard.press('Tab');
  expect(await browser.evaluate(() => Boolean(document.activeElement?.closest('nav')))).toBe(true);
});
