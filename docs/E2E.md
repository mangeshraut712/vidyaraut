# Portfolio journey coverage

The pinned Tester Army runner (`e2e` 0.26.1, `@e2e-dev/web` 0.17.2) requires Node 22.22.3+ on 22.x or Node 24.8+. The keyless suite uses exact browser interactions and functional assertions; it makes no model calls. The exported Pages site runs on a free loopback port under /vidyaraut/ and is stopped by the runner. No email is sent or meeting booked.

The keyboard checks in `tests/chat-focus.e2e.ts` cover Escape and Close, focus return to the launcher or invoking card, and unsent draft retention.

Run `npm ci`, `npx playwright install chromium`, then `npm run build` and `npm run test:e2e`. Reports are `.e2e/report.json` and `.e2e/summary.md`; artifacts are ignored. CI runs these same journeys with one worker. Existing type checking and build remain available.

| Journey | Meaningful outcome | Boundary |
| --- | --- | --- |
| overview links in tests/overview.e2e.ts | Projects, skills and certifications return to the named destination in the current language | Tap and narrow-screen Enter from an unrelated history entry |
| entry locale redirect and catalogue | Root redirects to English and the project link opens the catalogue | Actual static export and link |
| each featured project details (3 tests) | Selected canonical title, description and tags appear in its own dialog; keyboard/click dismissal restores focus | Shared catalogue records and stable ids; catalogue identity parity |
| home sections and cross-page navigation | Clicking Projects from skills page reaches home project content; all navigation sections exist | Actual app |
| project dialog keyboard navigation (project-focus.e2e.ts) | Separate journeys open the third catalogue card from Home and Contact from the first catalogue card. The next Tab stays inside each destination. | Static export, independent starting pages |
| resume download and safe destinations | Actual resume downloads, HTTP asset contains Vidya, LinkedIn/email destinations checked | External services not opened |
| desktop language and theme | Hindi retains projects route; theme survives reload | Actual app |
| navigation dismissal (navigation-dismissal.e2e.ts) | Escape closes either menu and returns focus. Switching layouts keeps the old menu closed. The navigation-text-size.e2e.ts checks also reach language choices at double text size on 320px and 1280px screens. | Chromium at 390px and 1360px |
| mobile menu | Marathi switch and mobile theme work, no horizontal overflow at 375px | Chromium viewport, not hardware |
| contact validation and draft | The first field containing only spaces or invisible marks receives focus. Correcting the fields enables a reviewable email draft. | No delivery service exists; user sends draft in mail app |
| real keyless chat | Skills answer from local in-browser guide; clear and close work | OpenRouter generation requires credentials and is excluded |
| puzzle and chat copying | A denied copy preserves the clue for editing and retry. Chat offers manual copying if clipboard access is unavailable. | Simulated clipboard writes and local chat replies only |
| offline chat | Blank input disabled and contact answer available | No remote provider |
| search | Empty result recovery, focus transfer to matching project, and Ctrl+K staying out of open project details (tests/search-modal.e2e.ts) | Actual local data |
| visual control matrix | Chat remains reachable at 1440 and 375 in light/dark with overflow checks | External game iframe uses synthetic HTML; visual screenshots captured separately |
| puzzle clue | Changing or repeating a sample prompt keeps the original multiline clue and any edited instruction. | Local editor only, without asking the agent or loading the game |
| content routes and game | Dedicated pages render, external iframe URL configured, unknown route404 | External game gameplay/network not tested |

The keyboard check in `tests/scroll-top.e2e.ts` starts at the contact section. It verifies that Scroll to top returns focus to the home link and the next Tab stays in the navigation bar in Chromium. A second check opens a direct Education link and returns to the top before switching to Hindi. The query stays intact, the old section fragment clears, and returning to the top adds no history entry.

The Pages export has no API server. Run the separate FastAPI tests with
`python -m unittest discover -s tests` after installing requirements.txt.
They cover malformed JSON, invalid roles and content, request budgets and the
keyless fallback. The browser does not open email or LinkedIn destinations.
Third-party gameplay and live model behavior are outside this suite.

The chat dictation journey uses simulated recognition events without microphone access.
Clear, switching agents, closing chat and sending discard pending speech. An explicit
Stop still accepts the final words.

The offline skills suggestion sends its own question and returns focus to the editor.
The test checks that the multiline draft stays intact until Enter submits it.
