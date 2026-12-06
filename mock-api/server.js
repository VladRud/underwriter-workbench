// Mock API: json-server 0.17 plus the extras listed in docs/DATA-MODEL.md.
const fs = require('node:fs');
const path = require('node:path');
const jsonServer = require('json-server');

const PORT = Number(process.env.PORT ?? 3001);
// DB_FILE lets e2e run on its own copy of the data, next to a dev API on db.json.
const dbFile = path.join(__dirname, process.env.DB_FILE ?? 'db.json');
const seedFile = path.join(__dirname, 'seed.json');

// On Vercel (docs/DECISIONS.md 010) a function can't write files, and each function instance has its own memory, so
// the data is one JSON value in Upstash Redis, shared by every instance. It goes back to the seed a day after the last
// change. Without the Redis variables (a local VERCEL=1 run) the data stays in memory.
const onVercel = Boolean(process.env.VERCEL);
// A delay for local development, so skeletons and pending states can be seen; production answers as fast as it can.
const API_DELAY = Number(process.env.API_DELAY ?? (onVercel ? 0 : 400));
const redis =
  onVercel && (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL)
    ? require('@upstash/redis').Redis.fromEnv()
    : null;
const DB_KEY = 'db';
const DB_TTL_S = 24 * 60 * 60;
const seed = () => structuredClone(require('./seed.json'));

// DB_RESET=1 starts from the seed every time (e2e); otherwise the data of the last run is kept.
if (!onVercel && (process.env.DB_RESET === '1' || !fs.existsSync(dbFile)))
  fs.copyFileSync(seedFile, dbFile);

const server = jsonServer.create();
const router = jsonServer.router(onVercel ? seed() : dbFile);

server.use(jsonServer.defaults({ static: path.join(__dirname, 'public') }));
server.use(jsonServer.rewriter({ '/api/*': '/$1' }));

if (API_DELAY > 0) server.use((req, res, next) => setTimeout(next, API_DELAY));

// Forced failures for rollback and toast demos.
server.use((req, res, next) => {
  const header = req.get('X-Mock-Fail');
  if (header === '500' || header === '422' || req.query.__fail === '1') {
    const status = header === '422' ? 422 : 500;
    return res
      .status(status)
      .json({ message: status === 422 ? 'Mock validation error.' : 'Mock server error.' });
  }
  next();
});

server.use((req, res, next) => {
  if (req.method !== 'OPTIONS' && !req.get('Authorization')) {
    return res.status(401).json({ message: 'Missing Authorization header.' });
  }
  next();
});

if (redis) {
  // Every request reads the latest data; a write saves it back before it answers.
  // shortcut: two writes at the same moment can lose one of them; fine for a demo, a real backend needs a database.
  server.use(async (req, res, next) => {
    try {
      router.db.setState((await redis.get(DB_KEY)) ?? seed());
      next();
    } catch (error) {
      next(error);
    }
  });
  router.render = async (req, res) => {
    try {
      if (req.method !== 'GET') await redis.set(DB_KEY, router.db.getState(), { ex: DB_TTL_S });
      res.jsonp(res.locals.data);
    } catch {
      res.status(500).json({ message: 'Could not save the change.' });
    }
  };
}

server.use(jsonServer.bodyParser);

// json-server turns `*_like` into a RegExp: escape it so "(" is plain text, not a 500.
server.use((req, res, next) => {
  for (const key of Object.keys(req.query)) {
    if (key.endsWith('_like') && typeof req.query[key] === 'string') {
      req.query[key] = req.query[key].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  next();
});

const policyNoTaken = (policyNo, excludeId) => {
  const wanted = String(policyNo).trim().toLowerCase();
  return router.db
    .get('policies')
    .some((p) => p.policyNo.toLowerCase() === wanted && p.id !== excludeId)
    .value();
};

// Must come before the router, or json-server reads "check-unique" as a policy id.
server.get('/policies/check-unique', (req, res) => {
  const policyNo = String(req.query.policyNo ?? '').trim();
  if (!policyNo) return res.status(400).json({ message: 'policyNo is required.' });
  res.json({ unique: !policyNoTaken(policyNo, Number(req.query.excludeId)) });
});

// The async validator is only UX; the server still refuses duplicates.
server.use('/policies', (req, res, next) => {
  const policyNo = req.body?.policyNo;
  if (
    (req.method === 'POST' || req.method === 'PATCH' || req.method === 'PUT') &&
    policyNo != null
  ) {
    const id = Number(req.path.split('/')[1]);
    if (policyNoTaken(policyNo, id)) {
      return res.status(409).json({ message: `Policy number ${policyNo} is already in use.` });
    }
  }
  next();
});

server.post('/accounts', (req, res, next) => {
  const body = req.body ?? {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 120) {
    return res.status(422).json({ message: 'Name must be 2 to 120 characters long.' });
  }
  const premium = Number(body.premium) || 0;
  req.body = {
    segment: '',
    primaryLob: '',
    broker: '',
    underwriter: '',
    address: { street: '', city: '', state: '', zip: '' },
    logoUrl: '',
    renewalDate: null,
    ratedPremium: premium,
    lossRatio: 0,
    lossRatioTarget: 45,
    appetite: 'MEDIUM',
    triage: 0,
    winnability: 0,
    lifecycleStage: 'submitted',
    premiumGrowth: { yoyPct: 0, current: premium, target: premium },
    history: [],
    winnabilityInsights: { trend: [], market: 0, topCompetitor: 0, factors: [] },
    attention: [],
    compliance: [
      'KYC verification',
      'Required Documentation',
      'Regulatory approval',
      'Financial Verification',
    ].map((item) => ({ item, done: false })),
    ...body,
    name,
    premium,
    accountNumber: String(10000 + Math.floor(Math.random() * 90000)),
    status: 'Under review',
  };
  next();
});

server.use(router);

// Run directly, it listens; on Vercel, api/index.js exports it as the function.
if (require.main === module) {
  server.listen(PORT, () => {
    process.stdout.write(`Mock API on http://localhost:${PORT}/api (delay ${API_DELAY} ms)\n`);
  });
}

module.exports = server;
