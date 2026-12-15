/* ============ NetClient: Socket.IO wrapper for online mode ============ */
window.NetClient = {
  socket: null,
  playerId: null,
  roomId: null,
  resumeToken: null,
  joined: false,
  _joinInfo: null,

  available() {
    return typeof io !== 'undefined';
  },

  /* Resolves when the server has accepted the join; rejects on timeout */
  connect({ name, skin }, timeoutMs = 6000) {
    return new Promise((resolve, reject) => {
      if (!this.available()) {
        reject(new Error('socket.io client not loaded'));
        return;
      }
      // Stable per-browser token: lets the server hand our snake back
      // after a dropped connection (resume within the grace period).
      if (!this.resumeToken) {
        try {
          this.resumeToken = sessionStorage.getItem('snake-resume') ||
            ('r' + Math.random().toString(36).slice(2, 10));
          sessionStorage.setItem('snake-resume', this.resumeToken);
        } catch (e) {
          this.resumeToken = 'r' + Math.random().toString(36).slice(2, 10);
        }
      }
      this._joinInfo = { name, skin, resumeToken: this.resumeToken };

      if (!this.socket) {
        this.socket = io({ autoConnect: true, reconnection: true });
        this._bind();
      }

      let settled = false;
      const onWelcome = (data) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(data);
      };
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        this.socket.off('welcome', onWelcome);
        reject(new Error('connection timeout'));
      }, timeoutMs);

      this.socket.once('welcome', onWelcome);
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
      this.resumed = !!data.resumed;
      this.joined = true;
      if (this.onWelcome) this.onWelcome(data);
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
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  },

  /* Hooks (assigned by OnlineGame) */
  onWelcome: null,
  onSnapshot: null,
  onFood: null,
  onEvent: null,
  onDied: null,
  onDisconnect: null,
  onConnectError: null,
};
