/* ============ NetClient: Socket.IO wrapper for online mode ============ */
window.NetClient = {
  socket: null,
  playerId: null,
  roomId: null,
  privateCode: null,
  resumeToken: null,
  joined: false,
  _joinInfo: null,

  available() {
    return typeof io !== 'undefined';
  },

  /* Resolves when the server has accepted the join; rejects on timeout */
  connect({ name, skin, roomCode = '', createPrivate = false }, timeoutMs = 6000) {
    return new Promise((resolve, reject) => {
      if (!this.available()) {
        reject(new Error('socket.io client not loaded'));
        return;
      }
      // Stable per-browser token: lets the server hand our snake back
      // after a dropped connection (resume within the grace period).
      if (!this.resumeToken) {
        try {
          this.resumeToken = sessionStorage.getItem('snake-resume') || this._newResumeToken();
          sessionStorage.setItem('snake-resume', this.resumeToken);
        } catch (e) {
          this.resumeToken = this._newResumeToken();
        }
      }
      this._joinInfo = { name, skin, roomCode, createPrivate, resumeToken: this.resumeToken };

      if (!this.socket) {
        this.socket = io({ autoConnect: true, reconnection: true });
        this._bind();
      }

      let settled = false;
      const cleanup = () => {
        clearTimeout(timer);
        if (this.socket) {
          this.socket.off('welcome', onWelcome);
          this.socket.off('join_error', onJoinError);
        }
      };
      const onWelcome = (data) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(data);
      };
      const onJoinError = (data) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error(data && data.message || 'Could not join the room'));
      };
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('connection timeout'));
      }, timeoutMs);

      this.socket.once('welcome', onWelcome);
      this.socket.once('join_error', onJoinError);
      // _bind handles both the initial connection and later reconnects.
      if (this.socket.connected) this.socket.emit('join', this._joinInfo);
    });
  },

  _bind() {
    const s = this.socket;
    // Auto-rejoin after a dropped connection (new id assigned by the server)
    s.on('connect', () => {
      if (this._joinInfo && !this.joined) s.emit('join', this._joinInfo);
    });
    // Welcome can arrive again after a reconnect; restore input delivery and
    // report the new identity every time, not just for the initial join.
    s.on('welcome', (data) => {
      this.playerId = data.id;
      this.roomId = data.room || null;
      this.privateCode = data.inviteCode || null;
      if (this.privateCode && this._joinInfo) {
        this._joinInfo.roomCode = this.privateCode;
        this._joinInfo.createPrivate = false;
      }
      this.resumed = !!data.resumed;
      this.joined = true;
      if (this.onWelcome) this.onWelcome(data);
    });
    s.on('join_error', (data) => {
      this.joined = false;
      if (this.onJoinError) this.onJoinError(data);
    });
    s.on('disconnect', () => {
      this.joined = false;
      if (this.onDisconnect) this.onDisconnect();
    });
    s.on('snapshot', (data) => { if (this.onSnapshot) this.onSnapshot(data); });
    s.on('food', (data) => { if (this.onFood) this.onFood(data); });
    s.on('event', (data) => { if (this.onEvent) this.onEvent(data); });
    s.on('died', (data) => { if (this.onDied) this.onDied(data); });
    s.on('connect_error', () => { if (this.onConnectError) this.onConnectError(); });
  },

  _newResumeToken() {
    if (window.crypto && window.crypto.getRandomValues) {
      const bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return 'r' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  },

  sendInput(angle, boost) {
    if (!this.socket || !this.joined) return;
    this.socket.emit('input', {
      a: Math.round(angle * 1000) / 1000,
      b: boost ? 1 : 0,
      s: (this._seq = (this._seq || 0) + 1),
    });
  },

  disconnect() {
    this.joined = false;
    this._joinInfo = null;
    this.privateCode = null;
    this.roomId = null;
    // Explicitly leaving starts a new match; automatic reconnect keeps the token.
    this.resumeToken = null;
    try { sessionStorage.removeItem('snake-resume'); } catch (e) {}
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  },

  /* ---------------- Authoritative adventure runs (/adventure) --------------
   * A separate Socket.IO namespace with its own socket: the classic room
   * connection above and the trusted solo run never share listeners. The
   * server owns the whole simulation; this side only streams inputs and
   * receives snapshots/events (see server/PROTOCOL.md). */
  advSocket: null,
  advJoined: false,
  _advJoinInfo: null,

  connectAdventure({ name, seed, bossAt, bossType } = {}, timeoutMs = 6000) {
    return new Promise((resolve, reject) => {
      if (!this.available()) {
        reject(new Error('socket.io client not loaded'));
        return;
      }
      this._advJoinInfo = { name, seed, bossAt, bossType };
      if (!this.advSocket) {
        this.advSocket = io('/adventure', { autoConnect: true, reconnection: false });
        this._bindAdventure();
      }
      let settled = false;
      const cleanup = () => {
        clearTimeout(timer);
        if (this.advSocket) {
          this.advSocket.off('adv_welcome', onWelcome);
          this.advSocket.off('adv_error', onError);
        }
      };
      const onWelcome = (data) => {
        if (settled) return;
        settled = true;
        cleanup();
        this.advJoined = true;
        resolve(data);
      };
      const onError = (data) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error((data && data.message) || 'Could not start the run'));
      };
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('connection timeout'));
      }, timeoutMs);
      this.advSocket.once('adv_welcome', onWelcome);
      this.advSocket.once('adv_error', onError);
      if (this.advSocket.connected) this.advSocket.emit('join', this._advJoinInfo);
      else this.advSocket.once('connect', () => this.advSocket.emit('join', this._advJoinInfo));
    });
  },

  _bindAdventure() {
    const s = this.advSocket;
    s.on('adv_welcome', (data) => {
      this.advJoined = true;
      if (this.onAdvWelcome) this.onAdvWelcome(data);
    });
    s.on('adv_snapshot', (data) => { if (this.onAdvSnapshot) this.onAdvSnapshot(data); });
    s.on('adv_event', (data) => { if (this.onAdvEvent) this.onAdvEvent(data); });
    s.on('adv_end', (data) => { if (this.onAdvEnd) this.onAdvEnd(data); });
    s.on('adv_error', (data) => { if (this.onAdvError) this.onAdvError(data); });
    s.on('disconnect', () => {
      const wasJoined = this.advJoined;
      this.advJoined = false;
      if (wasJoined && this.onAdvDisconnect) this.onAdvDisconnect();
    });
    s.on('connect_error', () => { if (this.onAdvConnectError) this.onAdvConnectError(); });
  },

  sendAdventureInput(angle, boost) {
    if (!this.advSocket || !this.advJoined) return;
    this.advSocket.emit('input', {
      a: Math.round(angle * 1000) / 1000,
      b: boost ? 1 : 0,
    });
  },

  sendAdventureSkill(slot) {
    if (!this.advSocket || !this.advJoined) return;
    this.advSocket.emit('skill', { slot: Number(slot) === 1 ? 1 : 0 });
  },

  sendAdventureEvolve(choice) {
    if (!this.advSocket || !this.advJoined) return;
    this.advSocket.emit('evolve', { choice: String(choice) });
  },

  leaveAdventure() {
    if (this.advSocket) {
      try { this.advSocket.emit('leave'); } catch (e) { /* socket already gone */ }
    }
    this.disconnectAdventure();
  },

  disconnectAdventure() {
    this.advJoined = false;
    this._advJoinInfo = null;
    if (this.advSocket) {
      this.advSocket.removeAllListeners();
      this.advSocket.disconnect();
      this.advSocket = null;
    }
    this.onAdvWelcome = null;
    this.onAdvSnapshot = null;
    this.onAdvEvent = null;
    this.onAdvEnd = null;
    this.onAdvError = null;
    this.onAdvDisconnect = null;
    this.onAdvConnectError = null;
  },

  /* Hooks (assigned by OnlineGame / OnlineAdventureGame) */
  onWelcome: null,
  onSnapshot: null,
  onFood: null,
  onEvent: null,
  onDied: null,
  onDisconnect: null,
  onConnectError: null,
  onJoinError: null,
  onAdvWelcome: null,
  onAdvSnapshot: null,
  onAdvEvent: null,
  onAdvEnd: null,
  onAdvError: null,
  onAdvDisconnect: null,
  onAdvConnectError: null,
};
