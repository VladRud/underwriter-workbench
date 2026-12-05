# Features

The scope comes from two sources: what the assignment requires (marked **[req]**) and what the mockups show (marked **[mock]**). Anything in neither is out of scope. When a mockup element has no described behaviour, we pick the smallest sensible one. Links to screens the assignment doesn't include lead to the `coming-soon` page.

The viewer role sees everything, but write actions are disabled: Apply and Reply stay focusable (`aria-disabled`) with a tooltip that says why, the menu item Mark as completed with "(underwriters only)". The dialog routes are guarded, so a viewer who follows Add policy, Edit, Delete or "+ New" lands on `/forbidden`.

## Shell (every page)

### features/header [req + mock]

- Shows "Hi Arthur, welcome! You have N open tasks." The count comes from `TaskStore.openTasks`.
- Account search: `debounced(term)` → `GET /accounts?name_like=&_limit=5`, a dropdown of up to 5 results, and a click opens the account.
- Avatar menu with the role switch (underwriter / viewer). The role lives in memory, so a reload resets it to underwriter.

### features/main-nav [req + mock]

- Dashboard works. Accounts is highlighted on account pages, and `/accounts` redirects to `/dashboard`. Every other tab leads to coming-soon.
- The arrows scroll the row of pills.

## Dashboard `/dashboard`

### work-queue [req + mock]

- Filter pills Assigned to me / Pending Review / Referrals (one on at a time, `aria-pressed`), each with a count; the chosen one is kept in `?wq-filter=`. All tasks load at once and are filtered in memory.
  - Assigned shows all items, Pending Review filters by status, Referrals filters by type.
  - The Assigned count is the number of open items (not Completed), the same number as in the header.
- The row ⋮ menu has Open account and Mark as completed (optimistic; the row is dimmed with a spinner until it saves).

### portfolio-goals [req]

- Gauge with coloured zones and a target marker (loss ratio, retention), and progress "value / target" (new business, GWP).

### quick-actions [req + mock]

- New Submission links to `/dashboard/new-account`. The other buttons lead to coming-soon.

### market-intelligence [req]

- The five latest news items, with a dot coloured by severity.

### accounts-table — My accounts [req + mock]

- Search (`name_like`), Filter (status, appetite, line), Sort (a menu or a click on a column header) and pagination: all on the server and all in the URL (`acc-name_like`, `acc-status`, `acc-appetite`, `acc-primaryLob`, `acc-sort`, `acc-order`, `acc-group`, `acc-page`).
- The search box shows every keystroke; the table gets the text once typing stops for 300 ms.
- Filter is one pill with a menu of checkbox groups (status and appetite from their enums, lines from the lookups) and Clear filters, which leaves the search alone. The pill is filled while a menu filter is on. Several values of one filter mean "any of them".
- A click on a column header sorts by it; a second click on the same column flips the order. The Sort menu keeps the order when the field changes.
- The pager hides on the only page there is. From a page past the end (an old link), Previous goes to the last page there is.
- The empty state says whether nothing matches the search or filters, or there are no accounts yet (the same rule for every table: `TableState.emptyText`).
- Group [mock] by status, appetite or line (`acc-group`): the server sorts by the group field first, and the table shows a heading row over each group on the page.
- "+ New" [mock] and the quick action New Submission link to `/dashboard/new-account`, keeping the dashboard's query.
- A row click or ⋮ → Open account.
- Sticky header, highlighted active row, skeleton, empty state, error state with Retry.

### create-account (child route `/dashboard/new-account`) [mock]

- Fields: name (required, 2–120 characters), segment, primaryLob, broker (from lookups), renewalDate (must be in the future), premium.
- New accounts get the status Under review.
- Not optimistic: Create shows a spinner and "Saving…" while it waits; on success a toast with Open links to the account, the dialog closes and My accounts reloads. A failed request keeps the dialog open with the error toast.

## Account `/accounts/:id`

### account-header and needs-attention [req + mock]

- Breadcrumb, logo, address, account number, broker and underwriter, all from the resolver.
- Attention items come from `account.attention`. Their links lead to coming-soon.
- An unknown account id shows the not-found page and keeps its URL. Any other error fails the navigation and shows the error toast.

### performance-metrics [req]

- Winnability (label and dots), loss ratio against target, and premium growth, all from the account.
- Exposure distribution is each line's share of the policies' premium, biggest first, with its own skeleton.
- "See all factors" scrolls to Account Details (`#winnability`).
- "View history" (loss ratio) and "View trend" (premium) [mock] open a dialog with a month-by-month line chart built from `account.history`.

### policy-cards [req]

- One card per policy. A click scrolls to the matching table row, highlights it and moves focus to it (`PolicyStore.selectedId`).

### account-status [req]

- Stepper from Submitted to Renew driven by `lifecycleStage`, with `aria-current="step"`: the stages before it are done.
- Compliance checklist. "See history" leads to coming-soon.

### decision-support — Account Details [req + mock]

- The left menu: the open Decision Support group is a set of vertical tabs with keyboard support (Winnability and three more); Risk Assessment and Documents and Compliance are collapsed group titles. The counts are static. Only Winnability has content; the other tabs show a placeholder.
- Winnability shows the overall score, a trend line chart, the position against market and competitor, and the factors that raise or lower it (strongest first; bar widths relative to the strongest factor).
- AI Recommendations: Apply sets the status to applied and the button to "Applied". Optimistic with rollback; while it saves the button shows a spinner and "Applying…".

### communication [req + mock]

- Message cards with NEW / Responded badges, sender, date and body.
- Search (subject, sender, body) and a Filter menu (status) run on the client, through `TableState`; the empty state says when nothing matches. They are not in the URL. Group by status or sender puts a heading over each group.
- "N attachments" opens a popover with the file list; there is no download.
- Reply: an inline Signal Form (body required, 1–2000 characters, with a counter; Ctrl+Enter sends, Esc closes). It sends `PATCH replies + status responded`, optimistically: the form closes, the badge says Responded, Reply shows a spinner and "Sending…" until the server answers, and if it refuses both go back and the form reopens with the text.

### policies-table [req + mock]

- Columns as on the mockup. Rate change is renewal premium against expiring premium (N/A with nothing expiring); above 5% it is red. TOTAL sums the money columns; its rate change counts only renewing policies, and its loss ratio is weighted by premium.
- The loss ratio badge is coloured against the account's target, as in My accounts.
- Search (policy number, line) and a Filter menu (status, line) run on the client, through `TableState`; TOTAL counts only the rows shown. Selecting a card whose policy the filters hide clears them. They are not in the URL. Group by status or line puts a heading row over each group.
- The "+ Add policy" button [req; no button on the mockup] links to `policies/new`.
- ⋮ menu: Edit (links to `policies/:id/edit`) and Delete (links to `policies/:id/delete`, a confirmation dialog that closes and leaves the row with its loader until the server confirms, then it goes). A row being saved (added, edited, deleted) is dimmed, shows a spinner next to its status, and its ⋮ menu says "Saving…".

### policy-form (child routes, `roleGuard('underwriter')`) [req]

| Field                                    | Validation                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| policyNo                                 | required; pattern `^PL-\d{4}-\d{4,8}$`; async uniqueness (debounce 400, edit ignores itself) |
| lob, status                              | required                                                                                     |
| effective, expiration                    | required unless the status is Pending; expiration must be after effective                    |
| premium, expiringPremium                 | required; between 0 and 100M                                                                 |
| expiringTech, renewalToTech, renewalTech | required; 0 or more                                                                          |
| lossRatio                                | optional, 0–200                                                                              |

- Errors appear inline once a field was touched (focus left it) or after a submit attempt, which touches every field. Fields are spartan's `hlm-field` with `hlm-field-error`, which wire `aria-describedby` and `aria-invalid` themselves, with spartan's default rule for when an error shows.
- Save is disabled while the number check is pending. The save's loader is on the policy's row (the dialog closes at once). A click outside the dialog doesn't close it, so typed values aren't lost.
- On an invalid form Save stays enabled: a click shows every error (a disabled Save would leave untouched fields silent).
- On submit the dialog closes immediately and the row appears as pending. If the server fails, the row rolls back and a toast appears.

## System pages

- `not-found`, `forbidden` (where `roleGuard` sends the user) and `coming-soon`.
