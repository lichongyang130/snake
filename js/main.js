/* ============ Bootstrap ============ */
(function () {
  Analytics.init();
  const canvas = document.getElementById('canvas');
  const game = new Game(canvas);

  // Preload sprites, then wire up the UI
  Sprites.load().then(() => {
    UI.init(game);
    console.log('SNAKE: Evolution Zone ready.');
  });

  // Preload music tracks in the background
  AudioSys.loadMusic();

  // Debug/testing hooks
  window.__game = game;
  window.__UI = UI;

  // First user gesture unlocks WebAudio on mobile browsers
  const unlock = () => {
    AudioSys.init();
    AudioSys.loadMusic();
    if (UI.save && UI.save.music) AudioSys.setMusic(true);
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
})();
