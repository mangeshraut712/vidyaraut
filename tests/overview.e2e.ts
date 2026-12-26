import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

for (const [locale, route, label, hash] of [
  ['en', 'projects', 'Back to project overview', '#projects'],
  ['hi', 'skills', 'Back to skills overview', '#skills'],
  ['mr', 'certifications', 'Back to portfolio home', ''],
]) {
  for (const action of ['tap', 'Enter']) {
    test(`${action} returns from ${route} to its ${locale} overview regardless of prior history`, async ({ app, browser, screen }) => {
      if (action === 'Enter') await browser.setViewport({ width: 390, height: 844 });
      await app.open('/vidyaraut/en/skills/');
      const home = `/vidyaraut/${locale}/`;
      await app.open(`${home}${route}/`);
      const link = screen.getByRole('link', label);
      if (action === 'Enter') {
        await link.focus();
        await browser.keyboard.press('Enter');
      } else {
        await link.tap();
      }
      await expect(browser).toHaveURL(home + hash);
      if (hash) await expect(browser.locator(hash)).toBeAttached();
    });
  }
}
