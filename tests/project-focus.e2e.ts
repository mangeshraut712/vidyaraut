import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

for (const { start, project, destination } of [
  { start: '/vidyaraut/en/', project: 'project-2', destination: 'project-2' },
  { start: '/vidyaraut/en/projects/', project: 'project-0', destination: 'contact' },
]) {
  test(`project dialog moves keyboard focus from ${start} to #${destination}`, async ({ app, browser }) => {
    await app.open(start);
    const trigger = browser.locator(`#${project} button[aria-haspopup="dialog"]`);
    await trigger.focus();
    await trigger.press('Enter');
    const link = browser.locator('dialog[open] a');
    await link.focus();
    await link.press('Enter');
    await expect.poll(() => browser.evaluate(() => document.activeElement?.id ?? null)).toBe(destination);
    await browser.keyboard.press('Tab');
    await expect.poll(() => browser.evaluate(() =>
      document.activeElement?.parentElement?.closest('[id^="project-"], #contact')?.id ?? null,
    )).toBe(destination);
  });
}
