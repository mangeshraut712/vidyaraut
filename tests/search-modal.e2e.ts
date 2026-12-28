import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('project details retain keyboard focus until dismissed before search', async ({ app, browser, screen }) => {
  await app.open('/vidyaraut/en/');
  const trigger = screen.getByRole('button', 'View Details: Global Energy Market Dashboard');
  await trigger.focus();
  await trigger.press('Enter');
  const project = screen.getByRole('dialog', 'Global Energy Market Dashboard');
  await expect(project).toBeVisible();
  await browser.keyboard.press('Control+k');
  expect(await browser.evaluate(() => document.querySelectorAll('dialog[open]').length)).toBe(1);
  expect(await browser.evaluate(() => Boolean(document.activeElement?.closest('dialog[aria-labelledby]')))).toBe(true);
  await browser.keyboard.press('Escape');
  await expect(project).toBeHidden();
  await browser.keyboard.press('Control+k');
  await expect(screen.getByRole('searchbox')).toBeVisible();
  await browser.keyboard.press('Escape');
  await expect(screen.getByRole('searchbox')).toBeHidden();
});
