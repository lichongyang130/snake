/* ============ Game server: static files + Socket.IO + authoritative sim ============ *
 * Run:  node server/index.js   (default port 8000, or set PORT=…)
 *
 * Protocol (see server/PROTOCOL.md):
 *   client -> server : join {name, skin, resumeToken, roomCode?, createPrivate?} | input {a, b, s}
 *   server -> client : welcome | join_error | snapshot | food | event | died
 *
 * Rooms: players are matched into the fullest room that still fits (so people
 * meet each other), and a new room is opened when every room is full. Each
 * room runs its own authoritative 30 Hz simulation with bot fill.
 *
 * Resume: a disconnected player's snake keeps gliding for RESUME_MS. Rejoining
 * with the same resumeToken recovers either the snake or its death result.
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');
const { GameSim, WORLD } = require('./game-sim');
const { createApi } = require('./api');
const { attachAdventure } = require('./adventure');
const Moderation = require('../js/moderation');
const { JsonlFile } = require('./store');

const PORT = Number(process.env.PORT || 8000);
const ROOT = path.resolve(__dirname, '..');
const TICK_MS = 1000 / 30;        // 30 Hz simulation
const SNAP_EVERY = 2;             // -> 15 Hz snapshots
const FOOD_EVERY = 30;            // -> 1 Hz full food state
const ROOM_CAP = 12;              // snakes per room (humans + bots)
const RESUME_MS = 10000;          // reconnect grace period
const EMPTY_ROOM_MS = 60000;      // drop rooms that stayed empty this long

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon',
  '.md': 'text/plain; charset=utf-8',
};

function isPublicFile(filePath) {
  const relative = path.relative(ROOT, filePath);
  const parts = relative.split(path.sep);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative) || parts.some((part) => part.startsWith('.'))) return false;
  // Second HTML entry (3D prototype) plus the vendored Three.js build.
  return relative === 'index.html' || relative === '3d.html' ||
    ['assets', 'css', 'js', 'vendor'].includes(parts[0]) && parts.length > 1;
}

const server = http.createServer(async (req, res) => {
  // REST API + admin dashboard own /api/* and /admin.
  try {
    if (await api.handler(req, res)) return;
  } catch (error) {
    console.error('[api]', error);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end('{"error":"server-error"}');
    }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    res.end('Method not allowed');
    return;
  }
  let urlPath;
  try { urlPath = decodeURIComponent((req.url || '/').split('?')[0]); }
  catch (error) { res.writeHead(400); res.end('Bad request'); return; }
  if (urlPath.includes('\0')) { res.writeHead(400); res.end('Bad request'); return; }
  const filePath = path.resolve(ROOT, '.' + (urlPath === '/' ? '/index.html' : urlPath));
  // Never serve source backups, local saves, repository metadata or symlink escapes.
  if (!isPublicFile(filePath)) { res.writeHead(404); res.end('Not found'); return; }
  fs.realpath(filePath, (realError, realPath) => {
    if (realError || !isPublicFile(realPath)) { res.writeHead(404); res.end('Not found'); return; }
    fs.stat(realPath, (err, stat) => {
      if (err || !stat.isFile()) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(realPath).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') res.end();
      else fs.createReadStream(realPath).pipe(res);
    });
  });
});

const io = new Server(server, {
  cors: { origin: true },
  pingInterval: 8000,
  pingTimeout: 12000,
});

/* REST API (accounts, cloud save, rewards, safety, admin) on the same port. */
const api = createApi({ dataDir: path.join(__dirname, 'data') });

/* Authoritative solo-adventure runs on the /adventure namespace. */
const adventure = attachAdventure(io);
adventure.start();

/* Anti-cheat anomaly flags: humans never sustain more than SCORE_RATE_LIMIT
 * points per second (the same gate the score API applies). Violations are
 * appended for the admin queue instead of kicking mid-match. */
const anomaliesLog = new JsonlFile(path.join(__dirname, 'data', 'anomalies.jsonl'));
const SCORE_RATE_LIMIT = 400;
const scoreMarks = new Map(); // roomId -> Map(snakeId -> {score, at})

function trackScoreRates(room, nowMs) {
  let marks = scoreMarks.get(room.id);
  if (!marks) { marks = new Map(); scoreMarks.set(room.id, marks); }
  for (const snakeId of [...marks.keys()]) {
    if (!room.sim.snakes.has(snakeId)) marks.delete(snakeId);
  }
  for (const snake of room.sim.snakes.values()) {
    if (snake.isBot) continue;
    const score = Number(snake.score) || 0;
    const mark = marks.get(snake.id);
    if (!mark) { marks.set(snake.id, { score, at: nowMs }); continue; }
    const dt = (nowMs - mark.at) / 1000;
    if (dt < 1) continue;
    const rate = (score - mark.score) / dt;
    if (score < mark.score || rate > SCORE_RATE_LIMIT) {
      anomaliesLog.append({
        roomId: room.id, snakeId: snake.id, name: snake.name,
        score, rate: Math.round(rate * 10) / 10, at: nowMs,
      });
      console.warn(`[anomaly] ${snake.name} scored at ${Math.round(rate)}/s in ${room.id}`);
    }
    marks.set(snake.id, { score, at: nowMs });
  }
}

/* ---------------- rooms ---------------- */
class Room {
  constructor(id, privateCode = null) {
    this.id = id;
    this.privateCode = privateCode;
    this.sim = new GameSim();
    this.sockets = new Map();   // socket.id -> snake.id
    this.emptySince = Date.now();
  }
  get humans() { return this.sockets.size; }
}

const rooms = new Map();
let roomSeq = 1;
const pendingResumes = new Map(); // resumeToken -> {roomId, snakeId, ts}
const inputRate = new Map();      // socket.id -> {count, windowStart}

function createRoom(isPrivate = false) {
  // A private room link is a bearer capability, not an authenticated account.
  const code = isPrivate ? crypto.randomBytes(16).toString('hex') : null;
  const room = new Room('room-' + roomSeq++, code);
  rooms.set(room.id, room);
  return room;
}

/* Reserve the four bot slots the simulation always maintains. */
function roomHasSpace(room) {
  const humans = [...room.sim.snakes.values()].filter((snake) => !snake.isBot).length;
  return humans < ROOM_CAP - 4;
}

/* Matchmaking: join the fullest room that still fits, so players meet */
function findRoom() {
  let best = null;
  for (const room of rooms.values()) {
    if (room.privateCode || !roomHasSpace(room)) continue;
    if (!best || room.humans > best.humans) best = room;
  }
  return best || createRoom();
}

function attach(room, socket, snakeId, token) {
  room.sockets.set(socket.id, snakeId);
  socket.join(room.id);
  socket.data.roomId = room.id;
  socket.data.snakeId = snakeId;
  socket.data.token = token;
  room.emptySince = null;
}

function discardPending(token, pending) {
  pendingResumes.delete(token);
  const room = rooms.get(pending.roomId);
  if (!room) return;
  room.sim.leave(pending.snakeId);
  if (room.humans === 0 && !room.emptySince) room.emptySince = Date.now();
}

/* ---------------- socket handlers ---------------- */
io.on('connection', (socket) => {
  inputRate.set(socket.id, { count: 0, windowStart: Date.now() });

  socket.on('join', (data = {}) => {
    if (socket.data.roomId) return;
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        ['name', 'skin', 'resumeToken', 'roomCode'].some((key) => data[key] !== undefined && typeof data[key] !== 'string') ||
        (data.createPrivate !== undefined && typeof data.createPrivate !== 'boolean')) {
      socket.emit('join_error', { message: 'Invalid join request.' });
      return;
    }
    const cleanName = Moderation.sanitizeNickname(data.name || 'Player');
    const name = (cleanName.rejected ? 'Player' : cleanName.name) || 'Player';
    const skin = ['blue-snake', 'pink-cat', 'tiger', 'snow-fox',
      'emerald-viper', 'golden-king', 'crimson-shark', 'frost-dragon',
      'galaxy-worm', 'lava-serpent'].includes(data.skin)
      ? data.skin : 'blue-snake';
    const token = (data.resumeToken || '').slice(0, 40);
    const roomCode = data.roomCode || '';
    const createPrivate = data.createPrivate === true;
    if (roomCode && !/^[a-f0-9]{32}$/.test(roomCode)) {
      socket.emit('join_error', { message: 'Invalid private room link.' });
      return;
    }

    // ---- Resume: recover the snake or its result within RESUME_MS ----
    const pend = token ? pendingResumes.get(token) : null;
    if (pend && Date.now() - pend.ts < RESUME_MS) {
      const room = rooms.get(pend.roomId);
      const snake = room && room.sim.snakes.get(pend.snakeId);
      if (room && snake && (snake.alive || snake.deathEvent) && !createPrivate &&
          (!roomCode || room.privateCode === roomCode)) {
        pendingResumes.delete(token);
        attach(room, socket, snake.id, token);
        socket.emit('welcome', {
          id: snake.id, world: WORLD, tickMs: TICK_MS,
          room: room.id, resumed: true, ended: !snake.alive, inviteCode: room.privateCode,
        });
        socket.emit('food', room.sim.foodSnapshot());
        if (!snake.alive) socket.emit('died', snake.deathEvent);
        return;
      }
      discardPending(token, pend);
    } else if (pend) {
      discardPending(token, pend);
    }

    // ---- Fresh spawn ----
    let room;
    if (roomCode) {
      room = [...rooms.values()].find((r) => r.privateCode === roomCode);
      if (!room || !roomHasSpace(room)) {
        socket.emit('join_error', { message: 'Private room is unavailable or full.' });
        return;
      }
    } else {
      room = createPrivate ? createRoom(true) : findRoom();
    }
    const snake = room.sim.join(name, skin);
    attach(room, socket, snake.id, token);
    socket.emit('welcome', {
      id: snake.id, world: WORLD, tickMs: TICK_MS,
      room: room.id, resumed: false, ended: false, inviteCode: room.privateCode,
    });
    socket.emit('food', room.sim.foodSnapshot());
  });

  socket.on('input', (msg = {}) => {
    // Flood guard: at most ~60 input messages per second
    const rate = inputRate.get(socket.id);
    const now = Date.now();
    if (rate) {
      if (now - rate.windowStart > 1000) {
        rate.windowStart = now;
        rate.count = 0;
      }
      if (++rate.count > 60) return;
    }
    if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return;
    const room = rooms.get(socket.data.roomId);
    if (!room) return;
    const id = room.sockets.get(socket.id);
    if (!id) return;
    room.sim.setInput(id, msg.a, msg.b);
  });

  socket.on('disconnect', (reason) => {
    inputRate.delete(socket.id);
    const room = rooms.get(socket.data.roomId);
    if (!room) return;
    const snakeId = room.sockets.get(socket.id);
    room.sockets.delete(socket.id);
    if (!snakeId) return;
    // A lost connection must not leave boost held throughout the grace period.
    room.sim.setInput(snakeId, undefined, false);

    const token = socket.data.token;
    // Explicit quits and restarts must release their slot immediately; only a
    // transport loss warrants keeping a snake for the reconnect grace period.
    if (token && reason !== 'client namespace disconnect') {
      // Grace period: the snake keeps gliding so the owner can resume it
      pendingResumes.set(token, { roomId: room.id, snakeId, ts: Date.now() });
      setTimeout(() => {
        const pend = pendingResumes.get(token);
        if (pend && Date.now() - pend.ts >= RESUME_MS - 50) {
          pendingResumes.delete(token);
          const r = rooms.get(pend.roomId);
          if (r) {
            r.sim.leave(pend.snakeId);
            if (r.humans === 0 && !r.emptySince) r.emptySince = Date.now();
          }
        }
      }, RESUME_MS + 200);
    } else {
      room.sim.leave(snakeId);
      if (room.humans === 0 && !room.emptySince) room.emptySince = Date.now();
    }
  });
});

/* ---------------- main loop ---------------- */
setInterval(() => {
  for (const room of rooms.values()) {
    room.sim.tick(TICK_MS / 1000);
    trackScoreRates(room, Date.now());

    if (room.sim.tickCount % SNAP_EVERY === 0) {
      io.to(room.id).emit('snapshot', room.sim.snapshot());

      // Per-player death events are addressed inside 'ko'/'died'
      for (const ev of room.sim.events) {
        if (ev.type === 'died') {
          for (const [sid, snakeId] of room.sockets) {
            if (snakeId === ev.to) io.to(sid).emit('died', ev);
          }
        } else {
          io.to(room.id).emit('event', ev);
        }
      }
      room.sim.events.length = 0;
    }

    if (room.sim.tickCount % FOOD_EVERY === 0) {
      io.to(room.id).emit('food', room.sim.foodSnapshot());
    }

    // Drop rooms that stayed empty (no humans) for a while
    if (room.humans === 0 && room.emptySince && Date.now() - room.emptySince > EMPTY_ROOM_MS) {
      rooms.delete(room.id);
      scoreMarks.delete(room.id);
    }
  }
}, TICK_MS);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SNAKE: Evolution Zone server listening on http://0.0.0.0:${PORT}`);
});
