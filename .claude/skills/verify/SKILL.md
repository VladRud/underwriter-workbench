---
name: verify
description: Check a change before calling it done in this repo — lint (including FSD boundaries), unit tests, build, and e2e when routing, forms or a whole screen changed; optionally compare the UI with docs/mockups. Use after every code change and before every commit or PR.
---

# Verify a change

1. Run `npm run lint`. Fix boundary violations by moving the code one layer down; never disable the rule.
2. Run `npm test`. When a test fails, fix the code, not the test, unless the test is wrong about the requirement.
3. Run `npm run build`. Strict template errors count as failures.
4. If routes, guards, forms, the resolver or a whole screen changed, run `npm run e2e`.
5. If UI changed and the Playwright MCP is available:
   - start `npm run start:all`;
   - open the page at 1440 px and at 768 px;
   - compare it with the matching PNG in `docs/mockups/`;
   - list any visible differences.
6. Check the diff for `any`, `console.log`, `.subscribe(`, `providedIn: 'root'` inside `features/` or `entities/` (except the stores and `XxxApi` services CLAUDE.md allows in root), and Cyrillic text.
7. Report what passed, what you fixed, and anything left. Don't claim success unless every step passed.
