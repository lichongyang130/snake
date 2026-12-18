/* ============ REST API: accounts, cloud save, rewards, safety, admin ============
 * Mounted by server/index.js on the same port as the game (routes /api/* and
 * /admin). Design notes: server/API.md. Data lives in server/data/ (gitignored).
 *
 *   Auth        POST /api/auth/guest           device -> signed guest token
 *   Profiles    GET/PUT /api/profile           nickname, avatar, rename tokens
 *   Cloud save  GET/PUT /api/save              revisions, merge, anti-rollback
 *   Scores      POST /api/scores               plausibility + rate gated
 *   Leaderboard GET /api/leaderboards/:board   daily | weekly | alltime
 *   Rewards     POST/GET /api/claims           durable idempotent claim ledger
 *   Season      GET /api/season, POST /api/season/xp|claim
 *   Schedule    GET /api/events                server clock filters windows
 *   Remote cfg  GET /api/config                version, flags, rollout, A/B
 *   Safety      POST /api/reports, GET/PUT /api/blocks
 *   Inbox       GET /api/inbox, POST /api/inbox/claim
 *   Admin       /api/admin/* + GET /admin      token protected dashboard
 */
'use strict';

const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { JsonFile, JsonlFile } = require('./store');
const Moderation = require('../js/moderation');
const SaveMerge = require('../js/save-merge');
const rules = require('./rules');
const { replayRun } = require('./replay');
const { version: VERSION } = require('../package.json');

const TOKEN_TTL_MS = 30 * 86400000;
const MAX_BODY_BYTES = 300 * 1024;
const MAX_SAVE_BYTES = 256 * 1024;
const DEFAULT_MIN_VERSION = '3.0.0';
const DEFAULT_FEATURES = {
  cloudSync: false,           // staged rollout via {percent} in flags.json
  leaderboardSubmit: false,
  missionsTrusted: false,     // progress evidence is client-reported until then
  onlineAdventure: false,     // server-authoritative solo runs in the client
  reportButton: true,
};

const DEFAULT_TUNABLES = {};
const LEADERBOARD_LIMIT = 50;

function sha256(text) { return crypto.createHash('sha256').update(text).digest('hex'); }

function playerIdForDevice(deviceId) {
  return `p_${sha256(`snake-player:${deviceId}`).slice(0, 16)}`;
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isoDate(ms) { return new Date(ms).toISOString().slice(0, 10); }

function json(res, status, body, extraHeaders) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Game-Version': VERSION,
    ...(extraHeaders || {}),
  });
  res.end(payload);
}

function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJson(req) {
  const text = await readBody(req);
  if (!text) return {};
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('body must be an object');
    return parsed;
  } catch (error) {
    throw Object.assign(new Error('invalid JSON body'), { status: 400 });
  }
}

/* Sliding-window rate limiter keyed by bucket. */
function makeLimiter() {
  const hits = new Map();
  return function allow(bucket, max, windowMs, now = Date.now()) {
    let entry = hits.get(bucket);
    if (!entry || now - entry.start >= windowMs) {
      entry = { start: now, count: 0 };
      hits.set(bucket, entry);
    }
    entry.count += 1;
    if (hits.size > 5000) {
      for (const [key, value] of hits) if (now - value.start >= windowMs) hits.delete(key);
    }
    return entry.count <= max;
  };
}

function createApi(options = {}) {
  const dataDir = options.dataDir || path.join(__dirname, 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  /* --- secret & admin token --- */
  const secretFile = path.join(dataDir, 'secret');
  let secret;
  try { secret = fs.readFileSync(secretFile, 'utf8').trim(); } catch (e) { secret = ''; }
  if (!/^[a-f0-9]{64}$/.test(secret)) {
    secret = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretFile, `${secret}\n`, { mode: 0o600 });
  }
  const adminTokenFile = path.join(dataDir, 'admin-token');
  let adminToken = options.adminToken || process.env.ADMIN_TOKEN || '';
  if (!adminToken) {
    try { adminToken = fs.readFileSync(adminTokenFile, 'utf8').trim(); } catch (e) { adminToken = ''; }
    if (!adminToken) {
      adminToken = crypto.randomBytes(16).toString('hex');
      fs.writeFileSync(adminTokenFile, `${adminToken}\n`, { mode: 0o600 });
    }
  }

  /* --- durable state --- */
  const playersStore = new JsonFile(path.join(dataDir, 'players.json'), { players: {} });
  const savesStore = new JsonFile(path.join(dataDir, 'saves.json'), { saves: {} });
  const flagsStore = new JsonFile(path.join(dataDir, 'flags.json'), {
    features: {},            // explicit overrides only; defaults live in DEFAULT_FEATURES
    rollout: {},
    tunables: { ...DEFAULT_TUNABLES },
  });
  const abStore = new JsonFile(path.join(dataDir, 'ab.json'), { experiments: {}, overrides: {} });
  const eventsFile = path.join(dataDir, 'events.json');
  if (!fs.existsSync(eventsFile)) {
    const seed = path.join(__dirname, 'events.default.json');
    try { fs.copyFileSync(seed, eventsFile); } catch (e) { fs.writeFileSync(eventsFile, '{"events":[]}\n'); }
  }
  const eventsStore = new JsonFile(eventsFile, { events: [] });
  const claimsLog = new JsonlFile(path.join(dataDir, 'claims.jsonl'));
  const scoresLog = new JsonlFile(path.join(dataDir, 'scores.jsonl'));
  const reportsLog = new JsonlFile(path.join(dataDir, 'reports.jsonl'));
  const anomaliesLog = new JsonlFile(path.join(dataDir, 'anomalies.jsonl'));
  const claimIndex = new Map(); // idempotency key -> stored response
  for (const record of claimsLog.readTail(20000)) {
    if (record && record.key && !claimIndex.has(record.key)) claimIndex.set(record.key, record);
  }
  const allow = makeLimiter();

  /* --- player records --- */
  function getPlayer(playerId, create = false) {
    let player = playersStore.data.players[playerId];
    if (!player && create) {
      player = {
        id: playerId,
        nickname: `Player${playerId.slice(2, 6)}`,
        avatar: 'blue-snake',
        renameTokens: 2,       // first rename free + one spare; admin can grant more via mail
        createdAt: Date.now(),
        bannedUntil: 0,
        wallet: { coins: 0, gems: 0 },
        retention: {},
        season: null,
        blocks: [],
        gifts: [],
        stats: { claims: 0, scores: 0, reports: 0 },
      };
      playersStore.data.players[playerId] = player;
      playersStore.save();
    }
    return player || null;
  }

  function savePlayers() { playersStore.save(); }

  /* --- tokens --- */
  function sign(playerId, expiresAt) {
    const payload = `${playerId}.${expiresAt}`;
    const mac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return `v1.${payload}.${mac}`;
  }

  function verifyToken(token) {
    if (typeof token !== 'string' || token.length > 300) return null;
    const parts = token.split('.');
    if (parts.length !== 4 || parts[0] !== 'v1') return null;
    const [, playerId, expiresRaw, mac] = parts;
    const expected = crypto.createHmac('sha256', secret).update(`${playerId}.${expiresRaw}`).digest('hex');
    const a = Buffer.from(mac, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const expiresAt = Number(expiresRaw);
    if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;
    return playerId;
  }

  function authPlayer(req) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const playerId = verifyToken(token);
    if (!playerId) return { error: { status: 401, body: { error: 'unauthorized' } } };
    const player = getPlayer(playerId, true);
    if (player.bannedUntil && player.bannedUntil > Date.now()) {
      return { error: { status: 403, body: { error: 'banned', until: player.bannedUntil } } };
    }
    return { player, playerId };
  }

  function isAdmin(req) {
    const header = req.headers['x-admin-token'];
    if (typeof header !== 'string' || !header) return false;
    const a = Buffer.from(header, 'utf8');
    const b = Buffer.from(adminToken, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  /* --- feature flags with staged rollout + A/B ---
   * Semantics: features.* is a hard per-flag override (true = on for everyone,
   * false = off for everyone). rollout.* is a percentage gate that applies to
   * flags without an explicit override, giving staged rollout. */
  function resolveFeatures(playerId) {
    const overrides = flagsStore.data.features || {};
    const rollout = flagsStore.data.rollout || {};
    const out = {};
    for (const key of Object.keys({ ...DEFAULT_FEATURES, ...overrides, ...rollout })) {
      const hasOverride = Object.prototype.hasOwnProperty.call(overrides, key);
      if (hasOverride) {
        out[key] = overrides[key] === true;
        continue;
      }
      const percent = rollout[key];
      if (typeof percent === 'number') {
        if (!playerId) { out[key] = false; continue; }
        const bucket = rules.fnv1a(`${playerId}:${key}`) % 100;
        out[key] = bucket < Math.max(0, Math.min(100, percent));
        continue;
      }
      out[key] = DEFAULT_FEATURES[key] === true;
    }
    return out;
  }

  function abAssignments(playerId) {
    const out = {};
    if (!playerId) return out;
    const { experiments, overrides } = abStore.data;
    for (const [id, experiment] of Object.entries(experiments || {})) {
      const override = overrides && overrides[playerId] && overrides[playerId][id];
      if (override && Array.isArray(experiment.variants) && experiment.variants.includes(override)) {
        out[id] = override;
        continue;
      }
      const variants = Array.isArray(experiment.variants) ? experiment.variants : [];
      if (variants.length) out[id] = variants[rules.fnv1a(`${playerId}:${id}`) % variants.length];
    }
    return out;
  }

  /* --- leaderboard helpers --- */
  function boardWindow(board, now = Date.now()) {
    if (board === 'daily') return { since: Date.parse(`${isoDate(now)}T00:00:00Z`), until: Infinity };
    if (board === 'weekly') return { since: Date.parse(`${rules.weekStart(now)}T00:00:00Z`), until: Infinity };
    return { since: 0, until: Infinity }; // alltime
  }

  function leaderboard(board, limit = 20) {
    const windowRange = boardWindow(board);
    const best = new Map();
    for (const entry of scoresLog.readTail(5000)) {
      if (!entry || entry.at < windowRange.since || entry.at >= windowRange.until) continue;
      const previous = best.get(entry.playerId);
      if (!previous || entry.score > previous.score || (entry.score === previous.score && entry.at < previous.at)) {
        best.set(entry.playerId, entry);
      }
    }
    return [...best.values()]
      .sort((a, b) => b.score - a.score || a.at - b.at)
      .slice(0, Math.min(limit, LEADERBOARD_LIMIT))
      .map((entry, index) => ({ rank: index + 1, nickname: entry.nickname, score: entry.score, at: entry.at }));
  }

  /* --- claim ledger --- */
  function applyClaim(player, type, ref, payload, now) {
    const date = rules.today(now);
    if (type === 'checkin') {
      const status = rules.checkinStatus(player, now);
      if (status.days <= 0) return { status: 409, body: { error: 'already-claimed', today: status.today } };
      const reward = status.reward;
      player.retention = {
        ...player.retention,
        lastClaim: status.today,
        streak: status.nextStreak,
        cycleDay: status.nextDay,
      };
      player.wallet.coins += reward;
      return { status: 200, body: { applied: true, type, reward, wallet: { ...player.wallet }, state: { ...player.retention } } };
    }
    if (type === 'mission') {
      const item = typeof ref === 'string' ? ref : '';
      if (!item.startsWith(`day-${date}-`)) return { status: 409, body: { error: 'expired', date } };
      const def = rules.missionRoll(date).find((entry) => entry.id === item);
      if (!def) return { status: 409, body: { error: 'unknown-mission' } };
      const progress = payload && Number.isFinite(payload.progress) ? payload.progress : 0;
      if (progress < def.target) return { status: 409, body: { error: 'incomplete', target: def.target, progress } };
      player.wallet.coins += def.reward;
      return { status: 200, body: { applied: true, type, reward: def.reward, wallet: { ...player.wallet }, mission: item } };
    }
    if (type === 'challenge') {
      const rule = rules.challengeForDate(date);
      const item = `challenge-${date}-${rule.id}`;
      if (typeof ref === 'string' && ref && ref !== item) return { status: 409, body: { error: 'expired', date } };
      const progress = payload && Number.isFinite(payload.progress) ? payload.progress : 0;
      if (progress < rule.target) return { status: 409, body: { error: 'incomplete', target: rule.target, progress } };
      player.wallet.coins += rule.reward;
      return { status: 200, body: { applied: true, type, reward: rule.reward, wallet: { ...player.wallet }, challenge: item } };
    }
    return { status: 400, body: { error: 'unknown-type' } };
  }

  /* ---------------- routes ---------------- */
  async function handleApi(req, res, pathname) {
    const method = req.method || 'GET';
    const now = Date.now();

    if (method === 'OPTIONS') {
      res.writeHead(204, corsHeaders());
      res.end();
      return;
    }

    const parts = pathname.split('/').filter(Boolean); // ['api', ...]
    const route = parts.slice(1).join('/');

    /* ---- public ---- */
    if (route === 'version' && method === 'GET') {
      json(res, 200, { version: VERSION, minVersion: DEFAULT_MIN_VERSION, serverTime: now });
      return;
    }

    if (route === 'config' && method === 'GET') {
      if (!allow(`cfg:${clientIp(req)}`, 120, 60000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const auth = req.headers.authorization ? authPlayer(req) : { player: null };
      const playerId = auth.player ? auth.player.id : null;
      json(res, 200, {
        version: VERSION,
        minVersion: DEFAULT_MIN_VERSION,
        serverTime: now,
        features: resolveFeatures(playerId),
        rollout: flagsStore.data.rollout || {},
        tunables: flagsStore.data.tunables || {},
        ab: abAssignments(playerId),
      });
      return;
    }

    if (route === 'events' && method === 'GET') {
      const active = (eventsStore.data.events || []).filter((event) =>
        event && Number.isFinite(event.start) && Number.isFinite(event.end) && now >= event.start && now < event.end);
      json(res, 200, { serverTime: now, events: active });
      return;
    }

    if (route === 'auth/guest' && method === 'POST') {
      const ip = clientIp(req);
      if (!allow(`auth:${ip}`, 60, 60000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const body = await readJson(req);
      const deviceId = typeof body.deviceId === 'string' ? body.deviceId.trim() : '';
      if (deviceId.length < 4 || deviceId.length > 128) { json(res, 400, { error: 'invalid-device-id' }); return; }
      const playerId = playerIdForDevice(deviceId);
      const player = getPlayer(playerId, true);
      if (player.bannedUntil && player.bannedUntil > now) { json(res, 403, { error: 'banned', until: player.bannedUntil }); return; }
      const expiresAt = now + TOKEN_TTL_MS;
      json(res, 200, { token: sign(playerId, expiresAt), playerId, expiresAt, nickname: player.nickname });
      return;
    }

    const boardsMatch = route.match(/^leaderboards\/(daily|weekly|alltime)$/);
    if (boardsMatch && method === 'GET') {
      const limit = Math.max(1, Math.min(50, Number(req.url.split('limit=')[1]) || 20));
      json(res, 200, { board: boardsMatch[1], serverTime: now, entries: leaderboard(boardsMatch[1], limit) });
      return;
    }

    /* ---- authenticated ---- */
    // Admin routes authenticate with X-Admin-Token instead of a player token.
    const auth = parts[1] === 'admin' ? { player: null, playerId: null } : authPlayer(req);
    if (auth.error) { json(res, auth.error.status, auth.error.body); return; }
    const { player, playerId } = auth;

    if (route === 'profile' && method === 'GET') {
      json(res, 200, {
        playerId,
        nickname: player.nickname,
        avatar: player.avatar,
        renameTokens: player.renameTokens,
        wallet: player.wallet,
        createdAt: player.createdAt,
        stats: player.stats,
      });
      return;
    }

    if (route === 'profile' && method === 'PUT') {
      if (!allow(`profile:${playerId}`, 20, 60000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const body = await readJson(req);
      let response = { nickname: player.nickname, avatar: player.avatar, renameTokens: player.renameTokens };
      let changed = false;
      if (body.nickname !== undefined) {
        const clean = Moderation.sanitizeNickname(body.nickname);
        if (clean.rejected) { json(res, 422, { error: 'invalid-nickname', reason: clean.reason }); return; }
        if (clean.name !== player.nickname) {
          if (player.renameTokens <= 0) { json(res, 403, { error: 'no-rename-tokens', profile: response }); return; }
          player.nickname = clean.name;
          player.renameTokens -= 1;
          response.censored = clean.reason === 'profanity';
          changed = true;
        } else if (clean.changed) {
          response.censored = clean.reason === 'profanity';
        }
      }
      if (body.avatar !== undefined) {
        const avatar = String(body.avatar);
        if (!/^[a-z0-9-]{1,32}$/.test(avatar)) { json(res, 422, { error: 'invalid-avatar' }); return; }
        if (avatar !== player.avatar) { player.avatar = avatar; changed = true; }
      }
      if (changed) savePlayers();
      response = { nickname: player.nickname, avatar: player.avatar, renameTokens: player.renameTokens, ...(response.censored ? { censored: true } : {}) };
      json(res, 200, response);
      return;
    }

    if (route === 'save' && method === 'GET') {
      const stored = savesStore.data.saves[playerId];
      json(res, 200, stored || { revision: 0, updatedAt: 0, data: {} });
      return;
    }

    if (route === 'save' && method === 'PUT') {
      if (!allow(`save:${playerId}`, 60, 60000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const body = await readJson(req);
      const raw = JSON.stringify(body.data === undefined ? null : body.data);
      if (raw.length > MAX_SAVE_BYTES) { json(res, 413, { error: 'save-too-large' }); return; }
      if (body.data === undefined || !SaveMerge.isPlainObject(body.data)) { json(res, 400, { error: 'invalid-save' }); return; }
      const clientRevision = Number.isInteger(body.revision) ? body.revision : 0;
      const clientUpdatedAt = Number.isFinite(body.updatedAt) ? body.updatedAt : 0;
      if (clientUpdatedAt <= 0) { json(res, 400, { error: 'invalid-timestamp' }); return; }
      const mergeMode = body.mode === 'merge';
      const stored = savesStore.data.saves[playerId] || { revision: 0, updatedAt: 0, data: {} };

      if (clientRevision > stored.revision) {
        // The client cannot be ahead of the server; force a pull first.
        json(res, 409, { error: 'server-behind', server: stored });
        return;
      }
      if (clientRevision < stored.revision) {
        if (!mergeMode) { json(res, 409, { error: 'stale-revision', server: stored }); return; }
        const merged = SaveMerge.mergeSaves(stored.data, body.data);
        const next = { revision: stored.revision + 1, updatedAt: Math.max(stored.updatedAt, clientUpdatedAt, now), data: merged };
        savesStore.data.saves[playerId] = next;
        savesStore.save();
        json(res, 200, { ...next, merged: true });
        return;
      }
      // Equal revisions: a timestamp moving backwards is a rollback attempt.
      if (SaveMerge.isRollback(stored.updatedAt, clientUpdatedAt)) {
        json(res, 409, { error: 'rollback', server: stored });
        return;
      }
      const data = mergeMode ? SaveMerge.mergeSaves(stored.data, body.data) : body.data;
      const next = {
        revision: stored.revision + 1,
        updatedAt: Math.max(stored.updatedAt, clientUpdatedAt),
        data,
      };
      savesStore.data.saves[playerId] = next;
      savesStore.save();
      json(res, 200, next);
      return;
    }

    if (route === 'scores' && method === 'POST') {
      if (!allow(`score:${playerId}`, 12, 60000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const body = await readJson(req);
      const summary = { score: body.score, durationMs: body.durationMs };
      if (!rules.runSummaryPlausible(summary)) { json(res, 422, { error: 'implausible-summary' }); return; }
      const mode = body.mode === 'online' ? 'online' : 'solo';
      // Replay hardening: every submission carries the run's seed and input
      // trace. The server re-simulates it and rejects summaries the trace
      // cannot honestly earn (there is no mode that skips this gate — a
      // client-chosen mode must never bypass validation).
      if (!rules.traceStructurallyValid(body.trace, body.durationMs)) {
        anomaliesLog.append({ kind: 'trace-missing', playerId, score: Math.floor(body.score), mode, at: now });
        json(res, 422, { error: 'trace-required' });
        return;
      }
      const replay = replayRun({
        seed: body.trace.seed,
        events: body.trace.events,
        durationMs: body.durationMs,
        region: typeof body.trace.region === 'string' ? body.trace.region : undefined,
        bossAt: Number.isFinite(body.trace.bossAt) ? body.trace.bossAt : undefined,
        bossType: body.trace.bossType === 'storm-hawk' ? 'storm-hawk' : undefined,
      });
      const verdict = rules.replayAccepts({
        score: Math.floor(body.score),
        evolutions: body.evolutions,
        bossKills: body.bossKills,
        durationMs: body.durationMs,
      }, replay);
      if (!verdict.ok) {
        anomaliesLog.append({
          kind: 'replay-mismatch', playerId, nickname: player.nickname,
          claimed: Math.floor(body.score), replayed: replay.summary.score,
          reason: verdict.reason, mode, at: now,
        });
        json(res, 422, { error: 'replay-mismatch', reason: verdict.reason });
        return;
      }
      scoresLog.append({
        playerId, nickname: player.nickname, score: Math.floor(body.score),
        mode, validated: 'replay', replayed: replay.summary.score, at: now,
      });
      player.stats.scores += 1;
      savePlayers();
      const entries = leaderboard('daily', LEADERBOARD_LIMIT);
      const rank = entries.findIndex((entry) => entry.nickname === player.nickname && entry.score === Math.floor(body.score)) + 1;
      json(res, 200, { accepted: true, board: 'daily', rank: rank || null, validated: 'replay' });
      return;
    }

    if (route === 'claims' && method === 'POST') {
      if (!allow(`claim:${playerId}`, 60, 60000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const body = await readJson(req);
      const type = body.type;
      if (!['checkin', 'mission', 'challenge'].includes(type)) { json(res, 400, { error: 'unknown-type' }); return; }
      const ref = body.ref === undefined || body.ref === null ? '' : String(body.ref).slice(0, 80);
      const date = rules.today(now);
      const key = typeof body.key === 'string' && body.key.length <= 120 && body.key
        ? body.key
        : `${type}:${ref}:${date}`;
      const replay = claimIndex.get(key);
      if (replay) { json(res, 200, { ...replay.result, replay: true }); return; }
      const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};
      const outcome = applyClaim(player, type, ref, payload, now);
      if (outcome.status !== 200) { json(res, outcome.status, outcome.body); return; }
      player.stats.claims += 1;
      savePlayers();
      const record = { playerId, type, ref, key, at: now, reward: outcome.body.reward || 0, result: outcome.body };
      claimsLog.append(record);
      claimIndex.set(key, record);
      json(res, 200, outcome.body);
      return;
    }

    if (route === 'claims' && method === 'GET') {
      const since = Number(req.url.split('since=')[1]) || 0;
      const claims = claimsLog.readTail(20000).filter((entry) => entry && entry.playerId === playerId && entry.at >= since)
        .map((entry) => ({ type: entry.type, ref: entry.ref, key: entry.key, at: entry.at, reward: entry.reward }));
      json(res, 200, { claims });
      return;
    }

    if (route === 'season' && method === 'GET') {
      const status = rules.seasonState(player, now);
      json(res, 200, {
        period: status.period,
        blocked: status.blocked,
        xp: status.state.xp,
        claimed: status.state.claimed,
        premium: !!status.state.premium,
        tiers: rules.SEASON_TIERS,
      });
      return;
    }

    if (route === 'season/xp' && method === 'POST') {
      if (!allow(`sxp:${playerId}`, 30, 60000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const body = await readJson(req);
      if (!rules.runSummaryPlausible(body)) { json(res, 422, { error: 'implausible-summary' }); return; }
      const status = rules.seasonState(player, now);
      if (status.blocked) { json(res, 409, { error: 'clock-rollback', period: status.period }); return; }
      const bonus = Number.isFinite(body.bonusXp) ? Math.max(0, Math.floor(body.bonusXp)) : 0;
      const gain = 10 + Math.floor(Math.max(0, body.score) / 25) + Math.min(500, bonus);
      status.state.xp = Math.min(1e9, status.state.xp + gain);
      savePlayers();
      json(res, 200, { gain, xp: status.state.xp, cycle: status.state.cycle });
      return;
    }

    if (route === 'season/claim' && method === 'POST') {
      const body = await readJson(req);
      const tierId = Number(body.tier);
      const status = rules.seasonState(player, now);
      const tier = rules.SEASON_TIERS.find((entry) => entry.id === tierId);
      if (status.blocked) { json(res, 409, { error: 'clock-rollback' }); return; }
      if (!tier) { json(res, 400, { error: 'unknown-tier' }); return; }
      if (status.state.xp < tier.xp) { json(res, 409, { error: 'tier-locked', xp: status.state.xp, need: tier.xp }); return; }
      if (status.state.claimed.includes(tierId)) { json(res, 409, { error: 'already-claimed' }); return; }
      status.state.claimed.push(tierId);
      player.wallet.coins += tier.reward;
      savePlayers();
      const key = `season:${status.period.id}:${tierId}`;
      const record = { playerId, type: 'season', ref: String(tierId), key, at: now, reward: tier.reward, result: { reward: tier.reward } };
      claimsLog.append(record);
      claimIndex.set(key, record);
      json(res, 200, { reward: tier.reward, claimed: status.state.claimed, wallet: { ...player.wallet } });
      return;
    }

    if (route === 'reports' && method === 'POST') {
      if (!allow(`report:${playerId}`, 5, 3600000, now)) { json(res, 429, { error: 'rate-limited' }); return; }
      const body = await readJson(req);
      const reasons = ['cheating', 'abuse', 'spam', 'other'];
      const reason = reasons.includes(body.reason) ? body.reason : 'other';
      const targetName = Moderation.sanitizeNickname(String(body.targetName || '')).name.slice(0, 14);
      if (!targetName) { json(res, 400, { error: 'missing-target' }); return; }
      reportsLog.append({
        reporterId: playerId,
        targetName,
        reason,
        matchId: typeof body.matchId === 'string' ? body.matchId.slice(0, 64) : '',
        at: now,
      });
      player.stats.reports += 1;
      savePlayers();
      json(res, 200, { recorded: true });
      return;
    }

    if (route === 'blocks' && method === 'GET') {
      json(res, 200, { blocks: player.blocks });
      return;
    }

    if (route === 'blocks' && method === 'PUT') {
      const body = await readJson(req);
      if (!Array.isArray(body.blocks) || body.blocks.length > 100 ||
          body.blocks.some((entry) => typeof entry !== 'string' || entry.length > 64)) {
        json(res, 400, { error: 'invalid-blocks' });
        return;
      }
      player.blocks = [...new Set(body.blocks)];
      savePlayers();
      json(res, 200, { blocks: player.blocks });
      return;
    }

    if (route === 'inbox' && method === 'GET') {
      json(res, 200, { gifts: player.gifts.filter((gift) => !gift.claimed) });
      return;
    }

    if (route === 'inbox/claim' && method === 'POST') {
      const body = await readJson(req);
      const gift = player.gifts.find((entry) => entry.id === body.id && !entry.claimed);
      if (!gift) { json(res, 404, { error: 'unknown-gift' }); return; }
      gift.claimed = true;
      gift.claimedAt = now;
      savePlayers();
      json(res, 200, { gift });
      return;
    }

    /* ---- admin ---- */
    if (parts[1] === 'admin') {
      if (!isAdmin(req)) { json(res, 401, { error: 'admin-token-required' }); return; }
      const adminRoute = parts.slice(2).join('/');

      if (adminRoute === 'players' && method === 'GET') {
        const query = String((req.url.split('q=')[1] || '').split('&')[0]).toLowerCase();
        const list = Object.values(playersStore.data.players)
          .filter((entry) => !query ||
            entry.id.includes(query) || String(entry.nickname).toLowerCase().includes(query))
          .slice(0, 50)
          .map((entry) => ({
            id: entry.id, nickname: entry.nickname, avatar: entry.avatar,
            bannedUntil: entry.bannedUntil || 0, wallet: entry.wallet, stats: entry.stats,
            createdAt: entry.createdAt,
          }));
        json(res, 200, { players: list });
        return;
      }

      if (adminRoute === 'ban' && method === 'POST') {
        const body = await readJson(req);
        const target = getPlayer(String(body.playerId || ''), false);
        if (!target) { json(res, 404, { error: 'unknown-player' }); return; }
        const minutes = Number.isFinite(body.minutes) ? Math.max(1, Math.floor(body.minutes)) : 0;
        target.bannedUntil = minutes ? now + minutes * 60000 : Number.MAX_SAFE_INTEGER;
        savePlayers();
        json(res, 200, { playerId: target.id, bannedUntil: target.bannedUntil });
        return;
      }

      if (adminRoute === 'unban' && method === 'POST') {
        const body = await readJson(req);
        const target = getPlayer(String(body.playerId || ''), false);
        if (!target) { json(res, 404, { error: 'unknown-player' }); return; }
        target.bannedUntil = 0;
        savePlayers();
        json(res, 200, { playerId: target.id, bannedUntil: 0 });
        return;
      }

      if (adminRoute === 'mail' && method === 'POST') {
        const body = await readJson(req);
        const target = getPlayer(String(body.playerId || ''), false);
        if (!target) { json(res, 404, { error: 'unknown-player' }); return; }
        const gift = {
          id: `gift-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          at: now,
          coins: Number.isFinite(body.coins) ? Math.max(0, Math.floor(body.coins)) : 0,
          item: typeof body.item === 'string' ? body.item.slice(0, 40) : '',
          message: String(body.message || '').slice(0, 200),
          claimed: false,
        };
        if (!gift.coins && !gift.item) { json(res, 400, { error: 'empty-gift' }); return; }
        target.gifts.push(gift);
        savePlayers();
        json(res, 200, { gift });
        return;
      }

      if (adminRoute === 'flags' && method === 'GET') {
        json(res, 200, flagsStore.data);
        return;
      }

      if (adminRoute === 'flags' && method === 'PUT') {
        const body = await readJson(req);
        for (const section of ['features', 'rollout', 'tunables']) {
          if (body[section] && typeof body[section] === 'object' && !Array.isArray(body[section])) {
            flagsStore.data[section] = { ...flagsStore.data[section], ...body[section] };
          }
        }
        flagsStore.save();
        json(res, 200, flagsStore.data);
        return;
      }

      if (adminRoute === 'ab' && method === 'GET') {
        const playerIdQuery = String((req.url.split('playerId=')[1] || '').split('&')[0]);
        json(res, 200, {
          experiments: abStore.data.experiments,
          overrides: abStore.data.overrides,
          assignments: playerIdQuery ? abAssignments(playerIdQuery) : undefined,
        });
        return;
      }

      if (adminRoute === 'ab' && method === 'PUT') {
        const body = await readJson(req);
        if (body.experiment && Array.isArray(body.experiment.variants)) {
          const id = String(body.experiment.id || '').slice(0, 40);
          if (!/^[a-z0-9-]{2,40}$/.test(id) || body.experiment.variants.length < 2 ||
              body.experiment.variants.some((v) => typeof v !== 'string' || v.length > 20)) {
            json(res, 400, { error: 'invalid-experiment' });
            return;
          }
          abStore.data.experiments[id] = { variants: body.experiment.variants, createdAt: now };
          abStore.save();
        }
        if (body.override && typeof body.override.playerId === 'string') {
          const { playerId: target, experiment, variant } = body.override;
          abStore.data.overrides[target] = abStore.data.overrides[target] || {};
          abStore.data.overrides[target][String(experiment)] = String(variant);
          abStore.save();
        }
        json(res, 200, abStore.data);
        return;
      }

      if (adminRoute === 'reports' && method === 'GET') {
        json(res, 200, { reports: reportsLog.readTail(200) });
        return;
      }

      if (adminRoute === 'anomalies' && method === 'GET') {
        json(res, 200, { anomalies: anomaliesLog.readTail(200) });
        return;
      }

      json(res, 404, { error: 'unknown-admin-route' });
      return;
    }

    json(res, 404, { error: 'unknown-route' });
  }

  function corsHeaders() {
    return {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token',
    };
  }

  /* Returns true when the request was claimed (API or admin page). */
  async function handler(req, res) {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/admin' || urlPath === '/admin/') {
      const page = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Game-Version': VERSION });
      res.end(page);
      return true;
    }
    if (!urlPath.startsWith('/api/')) return false;
    const base = corsHeaders();
    const originalWriteHead = res.writeHead.bind(res);
    res.writeHead = (status, headers) => originalWriteHead(status, { ...base, ...(headers || {}) });
    try {
      await handleApi(req, res, urlPath);
    } catch (error) {
      const status = error && Number.isInteger(error.status) ? error.status : 500;
      if (status >= 500) console.error('[api]', error);
      if (!res.headersSent) json(res, status, { error: (error && error.message) || 'server-error' });
      else try { res.end(); } catch (e) { /* already closed */ }
    }
    return true;
  }

  return { handler, dataDir, adminToken, state: { playersStore, savesStore, flagsStore, abStore, eventsStore, claimsLog, scoresLog, reportsLog }, leaderboard };
}

function createApiServer(options = {}) {
  const api = createApi(options);
  const server = http.createServer(async (req, res) => {
    const handled = await api.handler(req, res);
    if (!handled) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    }
  });
  return { server, api };
}

module.exports = { createApi, createApiServer, playerIdForDevice, DEFAULT_FEATURES };
