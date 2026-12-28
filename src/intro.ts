import './home.css';
const boot = document.querySelector<HTMLElement>('#boot')!;
const splash = document.querySelector<HTMLCanvasElement>('#splash')!;
const art = new Image();
const deadline = setTimeout(() => fail(new Error('Loading timed out')), 30000);

async function progress(value: number) {
  const ctx = splash.getContext('2d')!;
  const scale = art.naturalWidth / 1376;
  ctx.drawImage(art, 0, 0, 1376, 768);
  // The native artwork already contains the complete 68% layer.
  if (value !== 68) {
    ctx.drawImage(art, 732 * scale, 593 * scale, 84 * scale, 10 * scale, 732, 603, 84, 38);
    ctx.font = '900 31px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#542a19';
    ctx.fillStyle = '#fffbe7';
    ctx.strokeText(`${value}%`, 774, 633, 78);
    ctx.fillText(`${value}%`, 774, 633, 78);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(490, 656, 396, 42, 20);
    ctx.clip();
    ctx.drawImage(art, 808 * scale, 656 * scale, 40 * scale, 42 * scale, 490, 656, 396, 42);
    ctx.drawImage(art, 490 * scale, 656 * scale, 285 * scale, 42 * scale, 490, 656, 396 * value / 100, 42);
    ctx.restore();
  }
  splash.setAttribute('aria-valuenow', String(value));
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  if (!splash.isConnected) throw new Error('Launch cancelled');
}

async function launch() {
  const studio = document.querySelector<HTMLImageElement>('#studio')!;
  const forest = document.getElementById('forest')!;
  const theme = document.getElementById('gardenTheme')!;
  function garden(enabled: boolean) {
    forest.classList.toggle('outdoor', enabled);
    theme.setAttribute('aria-pressed', String(enabled));
    theme.textContent = `Garden Home: ${enabled ? 'On' : 'Off'}`;
  }
  try { garden(localStorage.getItem('bloom:garden') === 'on'); } catch { garden(false); }
  theme.onclick = () => {
    const enabled = !forest.classList.contains('outdoor');
    garden(enabled);
    try { localStorage.setItem('bloom:garden', enabled ? 'on' : 'off'); } catch { theme.textContent += ' (session only)'; }
  };
  const density = Math.min(splash.clientWidth / 1376, splash.clientHeight / 768) * window.devicePixelRatio;
  art.src = density > 1 ? '/43-loading-highres.png' : '/loading.png';
  await studio.decode();
  await Promise.all([art.decode(), new Promise(resolve => setTimeout(resolve, 1100))]);
  splash.width = art.naturalWidth;
  splash.height = art.naturalHeight;
  // Keep layout coordinates in the original 1376 x 768 design space.
  splash.getContext('2d')!.scale(splash.width / 1376, splash.height / 768);
  studio.remove();
  await progress(12);
  const home = new Image();
  home.src = forest.classList.contains('outdoor') ? '/06-home-alt-garden.png' : '/home.png';
  const login = document.querySelector<HTMLDialogElement>('#login')!;
  await Promise.all([home.decode(), ...['bg', 'controls'].map(layer => {
    const image = new Image();
    image.src = `/login-${layer}.png`;
    return image.decode();
  })]);
  await progress(68);
  const game = await import('./main.ts');
  await progress(90);
  const prefs = document.querySelector<HTMLDialogElement>('#prefs')!;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-link]')) {
    button.onclick = () => {
      if (prefs.open) prefs.close();
      document.getElementById(button.dataset.link!)!.click();
    };
  }
  game.ready();
  await progress(100);
  const form = login.querySelector('form')!;
  const status = form.querySelector('output')!;
  const unavailable = () => {
    status.textContent = '登录和注册服务尚未开放，请选择 Play as Guest。';
  };
  form.onsubmit = event => {
    event.preventDefault();
    unavailable();
  };
  for (const input of form.querySelectorAll('input')) input.onfocus = unavailable;
  const modes = form.querySelectorAll<HTMLButtonElement>('[aria-pressed]');
  modes.forEach((button, index) => {
    button.onclick = () => {
      modes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      form.classList.toggle('register', index === 1);
      status.textContent = '';
      if (index) unavailable();
    };
  });
  login.oncancel = event => event.preventDefault();
  login.onkeydown = login.onkeyup = event => event.stopPropagation();
  document.getElementById('guest')!.onclick = () => {
    login.close();
    document.querySelector<HTMLButtonElement>('[data-link=start]')!.focus({preventScroll:true});
  };
  const update = document.querySelector<HTMLDialogElement>('#updatePrompt')!;
  const notice = update.querySelector('output')!;
  const registration = await navigator.serviceWorker?.getRegistration().catch(() => undefined);
  const waiting = registration?.active && registration.waiting;
  const showLogin = () => { login.showModal(); login.focus(); };
  document.getElementById('previewUpdate')!.onclick = () => {
    notice.textContent = '';
    update.showModal();
  };
  document.getElementById('later')!.onclick = () => update.close();
  document.getElementById('updateNow')!.onclick = () => {
    notice.textContent = registration?.waiting
      ? '新版已下载，请关闭本站所有标签页后重新打开。'
      : '当前为预览，未检测到可用更新。';
  };
  if (waiting) {
    update.addEventListener('close', showLogin, {once:true});
    update.showModal();
  } else showLogin();
  clearTimeout(deadline);
  boot.hidden = true;
}
function fail(e: unknown) {
  clearTimeout(deadline);
  boot.style.color = 'white';
  console.error(e);
  boot.textContent = "Unable to start. Check WebGL 2 and your connection. ";
  const retry = document.createElement("button");
  retry.textContent = "Retry";
  retry.onclick = () => location.reload();
  boot.append(retry);
}
launch().catch(fail);
