# Data model and mock API

A collection exists only when its records change by id, or when the server has to filter and page through them. Anything that is only read and belongs to an account is nested inside the account. That gives 7 collections plus one singleton.

Conventions: ids are numbers, money is a number in dollars, percentages are numbers, dates are ISO strings, and the UI does the formatting.

## Collections

```ts
accounts {
  id: number; name: string; segment: string; primaryLob: string;
  broker: string; underwriter: string; accountNumber: string;
  address: { street: string; city: string; state: string; zip: string };
  logoUrl: string;
  status: 'Active' | 'Under review' | 'Pending';
  renewalDate: string; premium: number; ratedPremium: number;
  lossRatio: number; lossRatioTarget: number;
  appetite: 'HIGH' | 'MEDIUM' | 'CAUTIOUS';
  triage: number; winnability: number;              // 0–100, sortable
  lifecycleStage: 'submitted' | 'review' | 'quote' | 'bind' | 'issue' | 'renew';
  premiumGrowth: { yoyPct: number; current: number; target: number };
  history: { month: string; lossRatio: number; premium: number }[];
  winnabilityInsights: {
    trend: { month: string; score: number }[];
    market: number; topCompetitor: number;
    factors: { label: string; impact: number }[];   // impact > 0 raises winnability, < 0 lowers it
  };
  attention: { type: 'survey' | 'loss-control' | 'claims'; title: string; subtitle: string; linkLabel: string }[];
  compliance: { item: string; done: boolean }[];
}

policies {
  id: number; accountId: number; policyNo: string;  // unique without case, PL-YYYY-NNNN (the form accepts 4–8 digits)
  lob: string; status: 'Active' | 'Pending' | 'Expired';
  effective: string | null; expiration: string | null;
  expiringTech: number; expiringPremium: number;
  renewalToTech: number; renewalTech: number; premium: number;
  lossRatio: number | null;
}

messages {
  id: number; accountId: number; subject: string; from: string; sentAt: string; body: string;
  status: 'new' | 'responded';
  attachments: { name: string; sizeKb: number }[];
  replies: { body: string; sentAt: string }[];
}

recommendations { id: number; accountId: number; title: string; rationale: string; status: 'open' | 'applied' }

workQueue {
  id: number; originator: string; accountId: number; accountName: string; lob: string;
  type: 'Underwriter Referral' | 'Loss Control Request' | 'Email';
  status: 'New' | 'Pending Review' | 'Completed'; createdAt: string;
}

goals { id: string; title: string; kind: 'gauge' | 'progress'; value: number; target: number;
        targetRange?: [number, number]; zones?: { from: number; to: number; level: 'good' | 'warning' | 'critical' }[] }

news { id: number; title: string; source: string; publishedAt: string; severity: 'high' | 'medium' | 'info' }

lookups { lobs: string[]; statuses: string[]; appetites: string[]; segments: string[]; brokers: string[] }  // singleton
```

Notes:
- `accounts.premium` is stored as a field and is not recalculated from policies. The policies TOTAL and the exposure split are computed on the client. Seed numbers must not contradict each other.
- `goals.value` is stored in the seed.
- The whole work queue belongs to the current user, so there is no assignee.
- Work-queue counts: "Assigned to me" and the header count open items (status is not Completed); the Assigned list itself shows every item. "Pending Review" counts status Pending Review, "Referrals" counts type Underwriter Referral.
- The section counts in the Account Details menu (4 / 6 / 2) are not data. Only Winnability has content, so they are static UI.
- The user is a mock held in `AuthStore`. There is no `/me` endpoint.

## Seed

`mock-api/seed.json` holds:
- 12 accounts, with the mockup accounts (Maritime Logistics Corp id 101, NAMEX, Alliance Healthcare, GreenField…) kept as they are;
- about 40 policies;
- 3–5 messages and 2 recommendations per account;
- 15 work items, with counts that match the mockup tabs (12 / 8 / 3): 12 open (4 New + 8 Pending Review), 3 Completed, 3 Underwriter Referrals;
- 4 goals and 3 news items (the three on the mockup);
- the lookups object.

Fix the mockup typos ("Prorerty", "Meduim", `&#39;`).

## Endpoints (17)

| Endpoint | Used by | Notes |
|---|---|---|
| `GET /api/accounts?name_like&status&appetite&primaryLob&_sort&_order&_page&_limit` | My accounts, header search | Paging and sorting happen on the server, and the total comes from `X-Total-Count`. Repeat a param to select several values (`status=Active&status=Pending`). Group uses `_sort=<groupField>,<sortField>&_order=asc,<order>`. Header search sends `name_like` with `_limit=5`. |
| `GET /api/accounts/:id` | `accountResolver` | — |
| `POST /api/accounts` | create-account | Not optimistic; the list reloads afterwards. The server fills nested defaults. |
| `GET /api/lookups` | filters and forms | One request per session |
| `GET /api/accounts/:id/policies` | policy cards, exposure, policies table | One resource; json-server nested route |
| `GET /api/policies/check-unique?policyNo&excludeId` | async validator | Custom route → `{ unique: boolean }` |
| `POST /api/policies` | policy form (Add) | Optimistic; 409 if `policyNo` is taken |
| `PATCH /api/policies/:id` | policy form (Edit) | Optimistic; 409 if `policyNo` is taken |
| `DELETE /api/policies/:id` | delete dialog (policies table ⋮) | Waits for the server, the row shows a loader meanwhile; first thing to cut |
| `GET /api/accounts/:id/messages?_sort=sentAt&_order=desc` | communication | Search, filter and group happen on the client |
| `PATCH /api/messages/:id` | reply | `{ replies, status: 'responded' }`, optimistic |
| `GET /api/accounts/:id/recommendations` | decision-support | — |
| `PATCH /api/recommendations/:id` | Apply | `{ status: 'applied' }`, optimistic |
| `GET /api/workQueue?_sort=createdAt&_order=desc` | header count, work-queue | Tabs are counted on the client |
| `PATCH /api/workQueue/:id` | Mark as completed | Optimistic |
| `GET /api/goals` | portfolio-goals | — |
| `GET /api/news?_sort=publishedAt&_order=desc&_limit=5` | market-intelligence | — |

## `mock-api/server.js` (json-server 0.17)

- Rewrites `/api/*` to `/*`.
- `API_DELAY` (default 400 ms locally, 0 on Vercel) adds a delay so the skeletons are visible during development.
- `X-Mock-Fail: 500|422` or `?__fail=1` forces a failure, to demo rollbacks and toasts.
- A request without an `Authorization` header gets 401.
- `GET /policies/check-unique` is registered before the router and compares `policyNo` without case, ignoring `excludeId`.
- `POST`/`PATCH /policies` answer 409 when `policyNo` is taken, so the async validator is not the only guard.
- `*_like` values are escaped, so search text is matched literally ("(" no longer causes a 500).
- On `POST /accounts`, the server fills `history`, `winnabilityInsights`, `attention`, `compliance` and the metric fields with default values.
- `npm run api:reset` copies `seed.json` to `db.json`.
