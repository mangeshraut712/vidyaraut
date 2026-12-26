import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

for (const width of [390, 1360]) {
  test(`navigation dismisses on Escape and stays closed after resizing at ${width}px`, async ({ app, browser, screen }) => {
    const mobile = width === 390;
    await browser.setViewport({ width, height: 800 });
    await app.open('/vidyaraut/en/');
    const trigger = screen.getByRole('button', mobile ? 'Toggle menu' : 'Change language');
    const choice = mobile
      ? browser.locator('nav a[href="#skills"]').last()
      : screen.getByRole('button', 'Hindi');
    await trigger.tap();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(await browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe(
      mobile ? 'Toggle menu' : 'Change language',
    );
    await choice.focus();
    await browser.keyboard.press('Escape');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(await browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe(
      mobile ? 'Toggle menu' : 'Change language',
    );

    await trigger.tap();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await browser.setViewport({ width: mobile ? 1360 : 390, height: 800 });
    await expect(screen.getByRole('button', mobile ? 'Change language' : 'Toggle menu')).toBeVisible();
    await browser.setViewport({ width, height: 800 });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
}
