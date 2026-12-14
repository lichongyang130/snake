/* ============ Game server: static files + Socket.IO + authoritative sim ============
 * Run:  node server/index.js   (default port 8000, or set PORT=…)
 *
 * Protocol (see server/PROTOCOL.md):
 *   client -> server : join {name, skin} | input {a, b, s}
 *   server -> client : welcome {id, world} | snapshot | food | event | died
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { Server } = require('socket.io');
const { GameSim, WORLD } = require('./game-sim');

const PORT = Number(process.env.PORT || 8000);
const ROOT = path.resolve(__dirname, '..');
const TICK_MS = 1000 / 30;        // 30 Hz simulation
const SNAP_EVERY = 2;             // -> 15 Hz snapshots
const FOOD_EVERY = 30;            // -> 1 Hz full food state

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

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let filePath = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

const io = new Server(server, {
  cors: { origin: true },
  pingInterval: 8000,
  pingTimeout: 12000,
});

const sim = new GameSim();
const sockets = new Map();   // socket.id -> snake.id
const inputRate = new Map(); // socket.id -> {count, windowStart}

io.on('connection', (socket) => {
  inputRate.set(socket.id, { count: 0, windowStart: Date.now() });

  socket.on('join', (data = {}) => {
    if (sockets.has(socket.id)) return;
    const name = String(data.name || 'Player').slice(0, 14).trim() || 'Player';
    const skin = ['blue-snake', 'pink-cat', 'tiger', 'snow-fox'].includes(data.skin)
      ? data.skin : 'blue-snake';
    const snake = sim.join(name, skin);
    sockets.set(socket.id, snake.id);
    socket.emit('welcome', {
      id: snake.id,
      world: WORLD,
      tickMs: TICK_MS,
    });
    // Send the food state immediately so the arena is not empty
    socket.emit('food', sim.foodSnapshot());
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
    const id = sockets.get(socket.id);
    if (!id) return;
    sim.setInput(id, msg.a, msg.b);
  });

  socket.on('disconnect', () => {
    const id = sockets.get(socket.id);
    if (id) {
      sim.leave(id);
      sockets.delete(id);
    }
    inputRate.delete(socket.id);
  });
});

/* ---------------- main loop ---------------- */
setInterval(() => {
  sim.tick(TICK_MS / 1000);

  if (sim.tickCount % SNAP_EVERY === 0) {
    const snap = sim.snapshot();
    io.emit('snapshot', snap);

    // Per-player death events are addressed inside 'ko'/'died'
    for (const ev of sim.events) {
      if (ev.type === 'died') {
        for (const [sid, snakeId] of sockets) {
          if (snakeId === ev.to) {
            io.to(sid).emit('died', ev);
          }
        }
      } else {
        io.emit('event', ev);
      }
    }
    sim.events.length = 0;
  }

  if (sim.tickCount % FOOD_EVERY === 0) {
    io.emit('food', sim.foodSnapshot());
  }
}, TICK_MS);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`SNAKE: Evolution Zone server listening on http://0.0.0.0:${PORT}`);
});
