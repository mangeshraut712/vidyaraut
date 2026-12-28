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

test('returning to the top clears the incoming section before switching language', async ({ app, browser, screen }) => {
  await app.open('/vidyaraut/en/?view=case%20study#education');
  await expect.poll(() => browser.evaluate(() => window.scrollY > 300)).toBe(true);
  const button = screen.getByRole('button', 'Scroll to top');
  await expect(button).toBeVisible();
  const entries = await browser.evaluate(() => window.history.length);
  await button.press('Enter');
  await expect(browser).toHaveURL('/vidyaraut/en/?view=case%20study');
  await expect.poll(() => browser.evaluate(() => window.scrollY)).toBe(0);
  expect(await browser.evaluate(() => window.history.length)).toBe(entries);
  expect(await browser.evaluate(() => document.querySelector(':target')?.id ?? null)).toBe(null);
  await screen.getByRole('button', 'Change language').tap();
  await screen.getByRole('button', 'Hindi').tap();
  await expect(browser).toHaveURL('/vidyaraut/hi/?view=case%20study');
  await expect.poll(() => browser.evaluate(() => window.scrollY)).toBe(0);
});
