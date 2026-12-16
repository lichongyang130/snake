/* ============ Adventure namespace: authoritative solo runs over Socket.IO ============
 * Mounts the '/adventure' namespace on the game server. Each socket gets its
 * own AdventureSim room (solo run); the client only sends inputs, skill use
 * and evolution choices. See server/PROTOCOL.md for the message reference.
 */
'use strict';

const { AdventureSim } = require('./adventure-sim');

const TICK_MS = 1000 / 30;
const SNAP_EVERY = 2;        // 15 Hz snapshots
const INPUT_BUDGET = 60;     // messages per second per socket

class AdventureRoom {
  constructor(socket, options = {}) {
    this.socket = socket;
    this.sim = new AdventureSim(options);
    this.inputs = 0;
    this.windowStart = Date.now();
    this.tickCount = 0;
  }

  allowInput() {
    const now = Date.now();
    if (now - this.windowStart > 1000) {
      this.windowStart = now;
      this.inputs = 0;
    }
    return ++this.inputs <= INPUT_BUDGET;
  }

  handleInput(msg) {
    if (!this.allowInput() || !msg || typeof msg !== 'object' || Array.isArray(msg)) return;
    this.sim.setInput(msg.a, msg.b);
  }

  handleSkill(msg) {
    if (!this.allowInput() || !msg || typeof msg !== 'object') return;
    const slot = Number(msg.slot);
    if (this.sim.useSkill(slot)) {
      this.socket.emit('adv_event', { type: 'skill', slots: this.sim.slots.slice() });
    }
  }

  handleEvolve(msg) {
    if (!this.allowInput() || !msg || typeof msg !== 'object') return;
    const choice = String(msg.choice || '');
    if (this.sim.evolve(choice)) {
      this.socket.emit('adv_event', {
        type: 'evolve', choice,
        genes: { ...this.sim.genes }, nextEvolveAt: this.sim.nextEvolveAt,
      });
    } else {
      this.socket.emit('adv_event', { type: 'evolve_rejected', choice });
    }
  }

  tick(dt) {
    this.sim.tick(dt);
    this.tickCount++;
    const events = this.sim.drainEvents();
    for (const event of events) this.socket.emit('adv_event', event);
    if (this.tickCount % SNAP_EVERY === 0) {
      this.socket.emit('adv_snapshot', this.sim.snapshot());
    }
    if (this.sim.ended) {
      this.socket.emit('adv_end', this.sim.summary());
      return true; // room finished
    }
    return false;
  }
}

/* Attaches the namespace. Returns { nsp, rooms, start, stop } so tests can
 * drive the loop manually. */
function attachAdventure(io, options = {}) {
  const nsp = io.of('/adventure');
  const rooms = new Map(); // socket.id -> AdventureRoom
  let timer = null;

  nsp.on('connection', (socket) => {
    socket.on('join', (data = {}) => {
      if (rooms.has(socket.id)) return;
      if (!data || typeof data !== 'object' || Array.isArray(data) ||
          (data.name !== undefined && typeof data.name !== 'string') ||
          (data.seed !== undefined && typeof data.seed !== 'string') ||
          (data.bossType !== undefined && typeof data.bossType !== 'string')) {
        socket.emit('adv_error', { message: 'Invalid join request.' });
        return;
      }
      const room = new AdventureRoom(socket, {
        name: data.name,
        seed: String(data.seed || '').slice(0, 64),
        bossAt: Number.isFinite(data.bossAt) ? data.bossAt : undefined,
        bossType: data.bossType === 'storm-hawk' ? 'storm-hawk' : undefined,
      });
      rooms.set(socket.id, room);
      socket.emit('adv_welcome', {
        world: room.sim.snapshot(),
        summary: room.sim.summary(),
      });
    });

    socket.on('input', (msg) => {
      const room = rooms.get(socket.id);
      if (room) room.handleInput(msg);
    });
    socket.on('skill', (msg) => {
      const room = rooms.get(socket.id);
      if (room) room.handleSkill(msg);
    });
    socket.on('evolve', (msg) => {
      const room = rooms.get(socket.id);
      if (room) room.handleEvolve(msg);
    });

    const drop = () => rooms.delete(socket.id);
    socket.on('leave', drop);
    socket.on('disconnect', drop);
  });

  function start() {
    if (timer) return;
    timer = setInterval(() => {
      for (const [id, room] of rooms) {
        const finished = room.tick(TICK_MS / 1000);
        if (finished) rooms.delete(id);
      }
    }, TICK_MS);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  return { nsp, rooms, start, stop };
}

module.exports = { attachAdventure, AdventureRoom };
