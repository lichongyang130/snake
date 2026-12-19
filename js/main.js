/* ============ Bootstrap ============ */
(function () {
  /* Last-resort visibility for crashes: the toast only fires once the UI is
   * up, and the original error still reaches the console and error hooks. */
  const reportCrash = (message) => {
    try {
      if (window.UI && typeof UI.toast === 'function' && document.getElementById('toast')) UI.toast(message);
    } catch (e) { /* UI not ready yet */ }
  };
  window.addEventListener('error', () => reportCrash('Something broke. Reload the page if it keeps happening.'));
  window.addEventListener('unhandledrejection', () => reportCrash('A background task failed. Progress may be incomplete.'));
  Analytics.init();
  if (window.I18n) I18n.init();
  const canvas = document.getElementById('canvas');
  const game = new Game(canvas);
  const onlineGame = new OnlineGame(canvas);
  const trustedGame = new OnlineAdventureGame(canvas);

  // Preload sprites, then wire up the UI
  Sprites.load().then(() => {
    UI.init(game, onlineGame, trustedGame);
    if (window.RegisterBackground) RegisterBackground.init();
    if (window.RegisterAmbience) RegisterAmbience.init();
    console.log('SNAKE: Evolution Adventure ready.');
    setupCloud();
  });

  /* Remote config + cloud sync boot: guest sign-in first so rollout and A/B
   * resolve per player, then apply tunables and (when the cloudSync feature
   * is enabled by remote config) reconcile the save. Never rejects. */
  async function setupCloud() {
    try {
      let signedIn = false;
      if (window.CloudSync) signedIn = await CloudSync.init();
      if (window.RemoteConfig) {
        await RemoteConfig.load(signedIn && CloudSync.token ? { authHeaders: CloudSync.authHeaders() } : {});
        if (window.GameConfig && RemoteConfig.updateRequired(GameConfig.version)) {
          console.info(`SNAKE: a newer build is available (min ${RemoteConfig.config.minVersion}).`);
        }
      }
      if (signedIn && window.CloudSync && UI.save) {
        if (CloudSync.featureEnabled('cloudSync')) await CloudSync.syncNow(UI.save);
        const blocks = await CloudSync.getBlocks();
        UI._blocks = blocks;
        if (UI.save && CloudSync.featureEnabled('cloudSync')) {
          const gifts = await CloudSync.claimInbox(UI.save);
          if (gifts.length) UI.persist();
        }
      }
      if (UI.refreshSafety) UI.refreshSafety();
    } catch (error) {
      // Cloud features are optional; the game must boot without them.
      console.info('SNAKE: cloud features unavailable, playing local-only.');
    }
  }

  // Preload music tracks and voice lines in the background
  AudioSys.loadMusic();
  AudioSys.loadVoice();

  // Debug/testing hooks
  window.__game = game;
  window.__online = onlineGame;
  window.__trusted = trustedGame;
  window.__UI = UI;

  // First user gesture unlocks WebAudio on mobile browsers
  const unlock = () => {
    AudioSys.init();
    AudioSys.loadMusic();
    AudioSys.loadVoice();
    if (UI.save && UI.save.music) AudioSys.setMusic(true);
    if (window.RegisterAmbience) RegisterAmbience.unlock();
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
})();
