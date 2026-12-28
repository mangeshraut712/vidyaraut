import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('home sections and cross-page navigation reach actual portfolio content', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/skills/');
  expect(await browser.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Geist');
  await expect(screen.getByRole('navigation')).toHaveCount(1);
  await expect(screen.getByRole('button', 'Toggle chat')).toHaveCount(1);
  await expect(screen.getByRole('button', 'Toggle theme', { visible: true })).toBeVisible();
  await browser.locator('nav').getByRole('link', 'Projects').tap();
  await expect(browser).toHaveURL('/vidyaraut/en/#projects', { timeout: 20000 });
  await expect(browser.locator('#projects')).toContainText(/featured projects/i);
  for (const id of ['skills', 'experience', 'education', 'contact', 'game']) {
    await expect(browser.locator(`#${id}`)).toBeAttached();
  }
});

test('resume download and safe email and professional destinations are usable', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  const download = await browser.waitForDownload(() => screen.getByRole('link', 'Download Resume').tap());
  expect(download.suggestedFilename).toBe('Vidya_Raut_Resume.md');
  const resume = await fetch(new URL('/vidyaraut/Vidya_Raut_Resume.md', app.baseUrl));
  expect(resume.status).toBe(200);
  expect(await resume.text()).toContain('VIDYA RAUT');
  await expect(browser.locator('#contact a[href*="linkedin.com"]')).toHaveCount(1);
  await expect(browser.locator('#contact a[href^="mailto:"]').first()).toHaveAttribute('href', 'mailto:vidyaraut17297@gmail.com');
});

test('desktop language switch preserves the page and theme persists on reload', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/projects/');
  await screen.getByRole('button', 'Change language').tap();
  await screen.getByRole('button', 'Hindi').tap();
  await expect(browser).toHaveURL('/vidyaraut/hi/projects/');
  await screen.getByRole('button', 'Toggle theme', { visible: true }).tap();
  const theme = await browser.evaluate(() => document.documentElement.className.includes('dark'));
  await app.open('/vidyaraut/hi/projects/');
  expect(await browser.evaluate(() => document.documentElement.className.includes('dark'))).toBe(theme);
});

test('changing language preserves the selected project and query', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/projects/?view=case%20study#project-1');
  await screen.getByRole('button', 'Change language').tap();
  await screen.getByRole('button', 'Hindi').tap();
  await expect(browser).toHaveURL('/vidyaraut/hi/projects/?view=case%20study#project-1');
  await expect(browser.locator('#project-1')).toBeAttached();
});

test('language switching keeps repeated and empty query values without a fragment', async ({ app, screen, browser }) => {
  const query = '?tag=C%2B%2B&tag=R%26D&empty=';
  await app.open(`/vidyaraut/en/projects/${query}`);
  await screen.getByRole('button', 'Change language').tap();
  await screen.getByRole('button', 'Hindi').tap();
  await expect(browser).toHaveURL(`/vidyaraut/hi/projects/${query}`);
});

test('language switching follows the latest section instead of the incoming fragment', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/?view=case%20study#skills');
  await browser.locator('nav').getByRole('link', 'Education').tap();
  await expect(browser).toHaveURL('/vidyaraut/en/?view=case%20study#education');
  await screen.getByRole('button', 'Change language').tap();
  await screen.getByRole('button', 'Hindi').tap();
  await expect(browser).toHaveURL('/vidyaraut/hi/?view=case%20study#education');
});

test('changing language on mobile keeps the section anchor', async ({ app, screen, browser }) => {
  await browser.setViewport({ width: 375, height: 812 });
  await app.open('/vidyaraut/en/#education');
  await screen.getByRole('button', 'Toggle menu').tap();
  await screen.getByRole('button', 'MR').tap();
  await expect(browser).toHaveURL('/vidyaraut/mr/#education');
  await expect(browser.locator('#education')).toBeAttached();
});

test('mobile menu navigates and switches Marathi without horizontal overflow', async ({ app, screen, browser }) => {
  await browser.setViewport({ width: 375, height: 812 });
  await app.open('/vidyaraut/en/');
  await screen.getByRole('button', 'Toggle menu').tap();
  await screen.getByRole('button', 'MR').tap();
  await expect(browser).toHaveURL('/vidyaraut/mr/');
  await screen.getByRole('button', 'Toggle theme', { visible: true }).tap();
  expect(await browser.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('contact validates fields and prepares a truthful email draft without sending', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  await browser.locator('#contact').scrollIntoView();
  await browser.locator('#contact button[type="submit"]').tap();
  expect(await browser.evaluate(() => (document.querySelector('#name') as HTMLInputElement).validity.valueMissing)).toBe(true);
  await browser.locator('#name').fill('   ');
  await browser.locator('#email').fill('qa@example.test');
  await browser.locator('#message').fill(' \n\u3000');
  await browser.locator('#contact button[type="submit"]').tap();
  expect(await browser.evaluate(() => document.activeElement?.id ?? null)).toBe('name');
  await expect(screen.getByRole('link', 'Open email draft')).toBeHidden();
  await browser.locator('#name').fill('QA Synthetic');
  await browser.locator('#contact button[type="submit"]').tap();
  expect(await browser.evaluate(() => document.activeElement?.id ?? null)).toBe('message');
  await expect(screen.getByRole('link', 'Open email draft')).toBeHidden();
  // Editing an earlier field must take priority over a previous message error.
  await browser.locator('#name').fill('  ');
  await browser.locator('#contact button[type="submit"]').tap();
  expect(await browser.evaluate(() => document.activeElement?.id ?? null)).toBe('name');
  await browser.locator('#name').fill('QA Synthetic');
  await browser.locator('#message').fill('\u200b\u200e');
  await browser.locator('#contact button[type="submit"]').tap();
  expect(await browser.evaluate(() => document.activeElement?.id ?? null)).toBe('message');
  await expect(screen.getByRole('link', 'Open email draft')).toBeHidden();
  await browser.locator('#message').fill('Synthetic local draft only 👩‍💻');
  await browser.locator('#contact button[type="submit"]').tap();
  await expect(browser.locator('#contact [role=status]')).toContainText('review and send');
  const href = await screen.getByRole('link', 'Open email draft').getAttribute('href');
  expect(href).toContain('mailto:');
  expect(decodeURIComponent(href!)).toContain('qa@example.test');
  expect(decodeURIComponent(href!)).toContain('Synthetic local draft only 👩‍💻');
  await browser.locator('#message').fill('Revised');
  await expect(screen.getByRole('link', 'Open email draft')).toBeHidden();
});

test('leaving a chat discards late dictation but Stop keeps its final words', async ({ app, browser, screen }) => {
  await browser.addInitScript(() => {
    class FakeRecognition {
      onstart?: () => void;
      onresult?: (event: unknown) => void;
      onend?: () => void;
      start() {
        document.body.dataset.starts = String(Number(document.body.dataset.starts ?? 0) + 1);
        const result = this.onresult;
        const end = this.onend;
        window.addEventListener('fixture-end', () => end?.(), { once: true });
        window.addEventListener('fixture-final', () => {
          result?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'fixture' } }] });
          end?.();
        }, { once: true });
        this.onstart?.();
      }
      stop() {}
      abort() { document.body.dataset.aborted = 'yes'; }
    }
    Object.defineProperty(window, 'SpeechRecognition', { value: FakeRecognition });
  });
  await app.open('/vidyaraut/en/');
  const tap = (name: string) => screen.getByRole('button', name, { exact: true }).tap();
  const input = browser.locator('form:has([aria-label="Send message"]) textarea');
  await tap('Toggle chat');
  await tap('Start dictation');
  const starts = await browser.evaluate(() => {
    const stop = document.querySelector<HTMLButtonElement>('[aria-label="Stop dictation"]')!;
    window.dispatchEvent(new Event('fixture-end'));
    stop.click();
    return document.body.dataset.starts ?? null;
  });
  expect(starts).toBe('1');
  await expect(screen.getByRole('button', 'Start dictation')).toBeVisible();
  for (const action of ['Clear chat', 'Puzzle', 'Close chat']) {
    await input.fill('draft');
    await browser.evaluate(() => delete document.body.dataset.aborted);
    await tap('Start dictation');
    await tap(action);
    if (action === 'Close chat') {
      await expect(screen.getByRole('button', 'Close chat')).toBeHidden();
      await tap('Toggle chat');
    }
    await browser.evaluate(() => window.dispatchEvent(new Event('fixture-final')));
    expect(await browser.evaluate(() => document.body.dataset.aborted ?? null)).toBe('yes');
    await expect(input).toHaveValue(action === 'Close chat' ? 'draft' : '');
  }
  await tap('Start dictation');
  await tap('Stop dictation');
  await browser.evaluate(() => window.dispatchEvent(new Event('fixture-final')));
  await expect(input).toHaveValue('draft fixture');

  await browser.evaluate(() => delete document.body.dataset.aborted);
  await tap('Start dictation');
  await tap('Send message');
  expect(await browser.evaluate(() => document.body.dataset.aborted ?? null)).toBe('yes');
  await expect(input).toHaveValue('');
  await input.fill('next draft');
  await browser.evaluate(() => window.dispatchEvent(new Event('fixture-final')));
  await expect(input).toHaveValue('next draft');
});

test('chat uses the offline portfolio guide and clears and closes the conversation', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  await screen.getByRole('button', 'Toggle chat').tap();
  const editor = browser.locator('textarea[placeholder*="experience"]');
  const draft = '  My unfinished question\nदुसरा प्रश्न?  ';
  await editor.fill(draft);
  await screen.getByRole('button', 'What are her strongest technical skills?').press('Enter');
  await expect(screen.getByText(/documented skills include Advanced Excel/, { exact: false })).toBeVisible();
  await expect(editor).toHaveValue(draft);
  await expect.poll(() => browser.evaluate(() => document.activeElement?.tagName ?? null)).toBe('TEXTAREA');
  const prevented = await browser.evaluate(() => {
    const repeat = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true });
    document.activeElement?.dispatchEvent(repeat);
    return repeat.defaultPrevented;
  });
  expect(prevented).toBe(true);
  await expect(editor).toHaveValue(draft);
  await editor.press('Enter');
  await expect(editor).toHaveValue('');
  await screen.getByRole('button', 'Clear chat').tap();
  await expect(screen.getByRole('button', 'What are her strongest technical skills?')).toBeVisible();
  await screen.getByRole('button', 'Close chat').tap();
  await expect(screen.getByRole('button', 'Send message')).toBeHidden();
});

test('clipboard failure keeps puzzle text available and a retry copies the edited clue', async ({ app, browser, screen }) => {
  await app.open('/vidyaraut/en/');
  await browser.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async () => { throw new DOMException('Denied', 'NotAllowedError'); } },
    });
    return null;
  });
  const clue = browser.locator('#game textarea');
  await clue.fill('First clue');
  const copy = screen.getByRole('button', 'Copy text', { exact: true });
  await copy.tap();
  await expect(browser.locator('#game [role="status"]')).toContainText('Select the text and copy it manually.');
  await expect(clue).toHaveValue('First clue');
  await browser.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    });
    return null;
  });
  await clue.fill('  Edited clue  ');
  await copy.tap();
  const feedback = browser.locator('#game [role="status"]');
  await expect(feedback).toContainText('Copied');
  // The action keeps its name while the status announces success.
  await expect(copy).toBeVisible();
  await expect(browser.locator('body')).toHaveAttribute('data-copied', 'Edited clue');
});

test('chat offers manual copying when the Clipboard API is missing', async ({ app, browser, screen }) => {
  await app.open('/vidyaraut/en/');
  await browser.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    return null;
  });
  await screen.getByRole('button', 'Toggle chat').tap();
  await screen.getByRole('button', 'What are her strongest technical skills?').tap();
  await screen.getByRole('button', 'Copy', { exact: true }).tap();
  await expect(screen.getByText('Select the text and copy it manually.')).toBeVisible();
  await expect(screen.getByText(/documented skills include Advanced Excel/, { exact: false })).toBeVisible();
});

test('chat rejects empty input and answers locally when external services are unavailable', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  await screen.getByRole('button', 'Toggle chat').tap();
  await browser.locator('textarea[placeholder*="experience"]').fill('   ');
  await expect(screen.getByRole('button', 'Send message')).toBeDisabled();
  await browser.locator('textarea[placeholder*="experience"]').fill('How can I contact Vidya?');
  await screen.getByRole('button', 'Send message').tap();
  await expect(screen.getByText(/vidyaraut17297@gmail.com/).last()).toBeVisible();
});

test('search recovers from an empty result and opens the matching project', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  await screen.getByRole('button', 'Search the portfolio').click();
  const search = screen.getByRole('searchbox');
  await search.fill('no-result-fixture');
  await expect(screen.getByText(/No matches/)).toBeVisible();
  await search.fill('battery');
  await search.press('Enter');
  await expect(browser).toHaveURL('/vidyaraut/en/#project-1');
  await expect.poll(() => browser.evaluate(() => document.activeElement?.id ?? null)).toBe('project-1');
});

test('separate content pages and external game embed have valid routes', async ({ app, screen, browser }) => {
  for (const route of ['/vidyaraut/en/projects/', '/vidyaraut/en/skills/', '/vidyaraut/en/certifications/']) {
    await app.open(route);
    await expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
  }
  await browser.route('https://marathigames.in/**', route => route.fulfill({ body: '<p>External game boundary</p>' }));
  await app.open('/vidyaraut/en/game/');
  await expect(browser).toHaveURL('/vidyaraut/en/#game');
  await screen.getByRole('button', 'Load Crossword Inline').tap();
  await expect(browser.locator('iframe[title="Marathi Crossword Game"]')).toHaveAttribute('src', 'https://marathigames.in/Crossword/crossword.html');
  const missing = await fetch(new URL('/vidyaraut/en/does-not-exist/', app.baseUrl));
  expect(missing.status).toBe(404);
});

test('desktop and mobile light and dark controls remain reachable', async ({ app, browser, screen }) => {
  // Isolate third party iframe fonts/network from screenshots of our own controls.
  await browser.route('https://marathigames.in/**', route => route.fulfill({ body: '<!doctype html><title>External game fixture</title><p>External game boundary</p>', headers: { 'content-type': 'text/html' } }));
  for (const width of [1440, 375]) {
    await browser.setViewport({ width, height: 900 });
    await app.open('/vidyaraut/en/');
    for (const theme of ['light', 'dark']) {
      const dark = await browser.evaluate(() => document.documentElement.classList.contains('dark'));
      if (dark !== (theme === 'dark')) await screen.getByRole('button', 'Toggle theme', { visible: true }).tap();
      await expect.poll(() => browser.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(theme === 'dark');
      expect(await browser.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await screen.getByRole('button', 'Toggle chat').tap();
      await expect(screen.getByRole('button', 'Send message')).toBeVisible();
      await screen.getByRole('button', 'Close chat').tap();
    }
  }
});


test('entry locale redirect and project catalogue actions navigate', async ({ app, screen, browser }) => {
  await app.open('/');
  await expect(browser).toHaveURL('/vidyaraut/en/');
  await browser.locator('#projects').scrollIntoView();
  await screen.getByRole('link', 'Explore project page').tap();
  await expect(browser).toHaveURL('/vidyaraut/en/projects/');
  await expect(screen.getByRole('heading', 'Portfolio case studies')).toBeVisible();
});


const featuredCases = [
  { id: 'project-0', title: 'Global Energy Market Dashboard', description: 'across 50+ countries', tags: ['Power BI', 'Market Intelligence', 'Data Visualization'] },
  { id: 'project-1', title: 'Battery Performance Analytics', description: 'predict Li-ion battery degradation patterns', tags: ['Python', 'Predictive Analytics', 'Energy Storage'] },
  { id: 'project-2', title: 'EV Charging Infrastructure Study', description: 'urban mobility infrastructure', tags: ['Strategic Planning', 'GIS Mapping', 'ROI Analysis'] },
];
for (const [index, project] of featuredCases.entries()) {
  test(`featured project details preserve selected identity: ${project.title}`, async ({ app, screen, browser }) => {
    await app.open('/vidyaraut/en/');
    await browser.locator('#projects').scrollIntoView();
    const trigger = screen.getByRole('button', `View Details: ${project.title}`);
    if (index === 0) {
      await trigger.focus();
      await trigger.press('Enter');
    } else await trigger.tap();
    const dialog = screen.getByRole('dialog', project.title);
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(project.description);
    for (const tag of project.tags) await expect(dialog).toContainText(tag);
    await expect.poll(() => browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe('Close project details');
    if (index === 0) await browser.keyboard.press('Escape');
    else await screen.getByRole('button', 'Close project details').tap();
    await expect(dialog).toBeHidden();
    await expect.poll(() => browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe(`View Details: ${project.title}`);
    await expect(browser).toHaveURL('/vidyaraut/en/');
    await trigger.tap();
    await dialog.getByRole('link', 'Explore project page').tap();
    await expect(browser).toHaveURL(`/vidyaraut/en/projects/#${project.id}`);
    await expect(browser.locator(`#${project.id}`)).toContainText(project.title);
    await expect(browser.locator(`#${project.id}`)).toContainText(project.description);
  });
}

test('search returns focus to a trigger activated without native button focus', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  await expect(screen.getByRole('button', 'Search the portfolio')).toBeVisible();
  const opened = await browser.evaluate(() => {
    const button = document.querySelector<HTMLButtonElement>('button[aria-keyshortcuts~="Control+K"]');
    if (!button) throw new Error('Expected the search trigger');
    button.blur();
    button.click();
    return !!document.querySelector('dialog[open] input[type=search]');
  });
  expect(opened).toBe(true);
  const search = screen.getByRole('searchbox');
  await expect(search).toBeVisible();
  await search.press('Escape');
  await expect(search).toBeHidden();
  await expect.poll(() => browser.evaluate(() =>
    document.activeElement?.matches('button[aria-keyshortcuts~="Control+K"]') ?? false
  )).toBe(true);
});

test('portfolio search leaves candidate selection keys to the input method', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  await screen.getByRole('button', 'Search the portfolio').click();
  const search = screen.getByRole('searchbox');
  await search.fill('battery');
  const handled = await browser.evaluate(() => {
    const input = document.querySelector('dialog[open] input[type="search"]');
    if (!input) throw new Error('Expected an open portfolio search');
    return [
      { key: 'k', ctrlKey: true, isComposing: true },
      { key: 'Enter', keyCode: 229 },
      { key: 'Escape', isComposing: true },
    ].map(options => {
      const event = new KeyboardEvent('keydown', { ...options, bubbles: true, cancelable: true });
      input.dispatchEvent(event);
      return event.defaultPrevented;
    });
  });
  // Only Escape needs its browser default suppressed to keep the native dialog open.
  expect(handled).toEqual([false, false, true]);
  await expect(search).toBeVisible();
  await search.press('Escape');
  await expect(search).toBeHidden();
});

test('native dialog cancellation respects an active composition session', async ({ app, screen, browser }) => {
  await app.open('/vidyaraut/en/');
  await screen.getByRole('button', 'Search the portfolio').click();
  const search = screen.getByRole('searchbox');
  await expect(search).toBeVisible();
  const stayedOpen = await browser.evaluate(() => {
    const input = document.querySelector('dialog[open] input[type="search"]');
    if (!input) throw new Error('Expected an open portfolio search');
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    const dialog = input.closest('dialog');
    if (!dialog) throw new Error('Expected the search dialog');
    dialog.requestClose();
    return dialog.open;
  });
  expect(stayedOpen).toBe(true);
  await browser.keyboard.press('Escape');
  await expect(search).toBeVisible();
  await browser.evaluate(() => {
    const input = document.querySelector('dialog[open] input[type="search"]');
    if (!input) throw new Error('Expected an open portfolio search');
    return input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
  });
  await browser.keyboard.press('Escape');
  await expect(search).toBeHidden();
});
