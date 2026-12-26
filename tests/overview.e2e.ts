import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

for (const [locale, route, label, hash] of [
  ['en', 'projects', 'Back to project overview', '#projects'],
  ['hi', 'skills', 'Back to skills overview', '#skills'],
  ['mr', 'certifications', 'Back to portfolio home', ''],
]) {
  test(`${route} returns to its ${locale} overview regardless of prior history`, async ({ app, browser, screen }) => {
    await app.open('/vidyaraut/en/skills/');
    const home = `/vidyaraut/${locale}/`;
    await app.open(`${home}${route}/`);
    await screen.getByRole('link', label).tap();
    await expect(browser).toHaveURL(home + hash);
    if (hash) await expect(browser.locator(hash)).toBeAttached();
  });
}
