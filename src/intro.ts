import './home.css';
import {player as localPlayer} from './progress.ts';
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
  home.src = '/home.png';
  const login = document.querySelector<HTMLDialogElement>('#login')!;
  await Promise.all([home.decode(), ...['login-art.png', 'register-art.png'].map(layer => {
    const image = new Image();
    image.src = `/${layer}`;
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
  const loginEmail = document.getElementById('loginEmail') as HTMLInputElement;
  const loginPassword = document.getElementById('loginPassword') as HTMLInputElement;
  const regName = document.getElementById('regName') as HTMLInputElement;
  const regEmail = document.getElementById('regEmail') as HTMLInputElement;
  const regPassword = document.getElementById('regPassword') as HTMLInputElement;
  const regConfirm = document.getElementById('regConfirm') as HTMLInputElement;
  let registering = false;
  // Local-only accounts: stored in this browser (salted SHA-256 when available).
  // There is no server account, so progress stays with the browser profile.
  type LocalAccount = {salt:string; hash:string; name:string; provider?:string};
  const loadAccounts = (): Record<string,LocalAccount> => {
    try { return JSON.parse(localStorage.getItem('bloom:accounts') || '{}') as Record<string,LocalAccount>; } catch { return {}; }
  };
  const saveAccounts = (accounts:Record<string,LocalAccount>) => {
    try { localStorage.setItem('bloom:accounts', JSON.stringify(accounts)); } catch {}
  };
  async function hashPassword(salt:string, password:string) {
    const text = salt + password;
    if (crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return 'fnv' + (h >>> 0).toString(16);
  }
  const enterGame = () => {
    login.close();
    document.querySelector<HTMLButtonElement>('[data-link=start]')!.focus({preventScroll:true});
  };
  const hint = () => registering
    ? 'Create a local account in this browser, or choose Play as Guest.'
    : Object.keys(loadAccounts()).length
      ? 'Welcome back — sign in with your local account, or continue as guest.'
      : 'Local version: create a browser-only account, or choose Play as Guest.';
  status.textContent = hint();
  const setMode = (registerMode:boolean) => {
    registering = registerMode;
    form.classList.toggle('register', registering);
    status.textContent = hint();
    (registering ? regName : loginEmail).focus({preventScroll:true});
  };
  document.getElementById('registerLink')!.onclick = () => setMode(true);
  document.getElementById('loginLink')!.onclick = () => setMode(false);
  form.onsubmit = async event => {
    event.preventDefault();
    if (registering) {
      const name = regName.value.trim().slice(0, 16);
      const email = regEmail.value.trim().toLowerCase();
      const password = regPassword.value;
      if (!name) { status.textContent = 'Please enter a player name.'; regName.focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = 'Please enter a valid email address.'; regEmail.focus(); return; }
      if (password.length < 6) { status.textContent = 'Password must be at least 6 characters.'; regPassword.focus(); return; }
      if (password !== regConfirm.value) { status.textContent = 'Passwords do not match.'; regConfirm.focus(); return; }
      const accounts = loadAccounts();
      if (accounts[email]) { status.textContent = 'An account with this email already exists here. Switch to Login below.'; return; }
      const bytes = crypto?.getRandomValues(new Uint8Array(8)) ?? new Uint8Array(8);
      const salt = [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
      accounts[email] = {salt, hash: await hashPassword(salt, password), name};
      saveAccounts(accounts);
      localPlayer.name = name;
      localPlayer.save();
      status.textContent = 'Local account created. Welcome!';
      enterGame();
      return;
    }
    const email = loginEmail.value.trim().toLowerCase();
    const password = loginPassword.value;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = 'Please enter a valid email address.'; loginEmail.focus(); return; }
    if (password.length < 6) { status.textContent = 'Password must be at least 6 characters.'; loginPassword.focus(); return; }
    const accounts = loadAccounts();
    const account = accounts[email] as LocalAccount | undefined;
    if (!account) { status.textContent = 'No local account found for this email. Register below, or continue as guest.'; return; }
    if (account.provider && !account.hash) { status.textContent = `This email is linked with ${account.provider}. Use Continue with ${account.provider} below.`; return; }
    if (account.hash !== await hashPassword(account.salt, password)) { status.textContent = 'Incorrect password for this local account.'; loginPassword.focus(); return; }
    if (localPlayer.name === 'Player One') { localPlayer.name = account.name; localPlayer.save(); }
    status.textContent = 'Signed in locally. Welcome back!';
    enterGame();
  };
  // Continue with Google/GitHub: real OAuth needs a server and provider client
  // credentials, which this static version does not have. These buttons run a
  // local demo linkage instead: enter an email, and a browser-only account is
  // created/linked under that provider name (the email is not verified).
  const providerPanel = document.getElementById('providerPanel')!;
  const providerLabel = document.getElementById('providerLabel')!;
  const providerEmail = document.getElementById('providerEmail') as HTMLInputElement;
  let pendingProvider: string | null = null;
  const openProvider = (name:string) => {
    pendingProvider = name;
    providerLabel.textContent = `Continue with ${name}`;
    providerEmail.value = '';
    providerPanel.hidden = false;
    status.textContent = `Local demo sign-in with ${name} — the email is stored only in this browser and is not verified by ${name}.`;
    providerEmail.focus();
  };
  const closeProvider = () => {
    pendingProvider = null;
    providerPanel.hidden = true;
    status.textContent = hint();
  };
  document.getElementById('googleLogin')!.onclick = () => openProvider('Google');
  document.getElementById('githubLogin')!.onclick = () => openProvider('GitHub');
  document.getElementById('providerCancel')!.onclick = closeProvider;
  const confirmProvider = () => {
    if (!pendingProvider) return;
    const email = providerEmail.value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.textContent = `Please enter a valid ${pendingProvider} email address.`; providerEmail.focus(); return; }
    const accounts = loadAccounts();
    const existing = accounts[email] as LocalAccount | undefined;
    if (existing) {
      if (!existing.provider) { existing.provider = pendingProvider; saveAccounts(accounts); }
    } else {
      accounts[email] = {salt:'', hash:'', name: email.split('@')[0].slice(0, 16) || 'Player One', provider: pendingProvider};
      saveAccounts(accounts);
    }
    const account = accounts[email] as LocalAccount;
    if (localPlayer.name === 'Player One') { localPlayer.name = account.name; localPlayer.save(); }
    status.textContent = `Signed in locally with ${pendingProvider}. Welcome!`;
    pendingProvider = null;
    providerPanel.hidden = true;
    enterGame();
  };
  document.getElementById('providerConfirm')!.onclick = confirmProvider;
  providerEmail.onkeydown = event => {
    if (event.key === 'Enter') { event.preventDefault(); confirmProvider(); }
  };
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
  document.getElementById('later')!.onclick = () => update.close();
  document.getElementById('updateNow')!.onclick = () => {
    notice.textContent = registration?.waiting
      ? 'New version downloaded. Please close all tabs of this site and reopen.'
      : 'No new version is ready yet.';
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
