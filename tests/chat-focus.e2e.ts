import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('Escape and Close return to the chat launcher without losing the draft', async ({ app, browser }) => {
  await app.open('/vidyaraut/en/');
  const launcher = browser.locator('[aria-label="Toggle chat"]');
  const input = browser.locator('form:has([aria-label="Send message"]) textarea');
  await launcher.press('Enter');
  await input.fill('Unsent draft');
  await browser.keyboard.press('Escape');
  await expect(browser.locator('[aria-label="Toggle chat"]:focus')).toBeVisible();
  await launcher.press('Enter');
  await expect(input).toHaveValue('Unsent draft');
  await browser.locator('[aria-label="Close chat"]').press('Enter');
  await expect(browser.locator('[aria-label="Toggle chat"]:focus')).toBeVisible();
});

test('closing an assistant returns to the invoking portfolio card', async ({ app, browser }) => {
  await app.open('/vidyaraut/en/');
  await expect(browser.locator('[aria-label="Toggle chat"]')).toBeVisible();
  const agent = browser.locator('button:has-text("Launch ")').first();
  await agent.focus();
  await agent.press('Enter');
  await expect(browser.locator('form textarea:focus')).toBeVisible();
  await browser.keyboard.press('Escape');
  await expect(browser.locator('button:focus:has-text("Launch Guide")')).toBeVisible();
});

test('Escape after clicking the chat heading returns to the clicked assistant', async ({ app, browser }) => {
  await app.open('/vidyaraut/en/');
  await expect(browser.locator('[aria-label="Toggle chat"]')).toBeVisible();
  await browser.locator('#agents button').first().click();
  await expect(browser.locator('form textarea:focus')).toBeVisible();
  await browser.locator('h3:has-text("AI Agent Desk")').click();
  await browser.keyboard.press('Escape');
  await expect(browser.locator('#agents button:focus:has-text("Launch Guide")')).toBeVisible();
});
