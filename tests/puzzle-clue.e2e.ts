import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('puzzle prompt changes preserve the clue and manual edits', async ({ app, browser, screen }) => {
  await app.open('/vidyaraut/mr/');
  const box = browser.locator('#game textarea');
  const hint = 'Give me a hint for this Marathi crossword clue:';
  const explain = 'Explain how to solve this clue step by step:';
  const clue = '  मराठी शब्द\nदुसरी ओळ 🧩  ';
  await box.fill(clue);
  const first = screen.getByRole('button', hint);
  const last = screen.getByRole('button', explain);
  await first.focus();
  await first.press('Enter');
  await expect(box).toHaveValue(hint + '\n' + clue);
  await last.tap();
  await last.tap();
  await expect(box).toHaveValue(explain + '\n' + clue);
  const revised = 'My version of the hint:\n' + clue;
  await box.fill(revised);
  await first.tap();
  await expect(box).toHaveValue(hint + '\n' + revised);
  await box.fill(explain + '\n' + clue);
  await first.tap();
  await expect(box).toHaveValue(hint + '\n' + explain + '\n' + clue);
  await box.fill('');
  await last.tap();
  await expect(box).toHaveValue(explain + '\n');
});
