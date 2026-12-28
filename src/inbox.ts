import './inbox.css';
import './mail-list.css';
import { player } from './progress.ts';

const messages = [
  ['Daily Gift', '100 Coins + 3 Seeds'],
  ['Garden Update', 'Your garden now keeps seeds from Daily Gifts. Come back tomorrow for another gift!'],
  ['Team Invitation', 'Join a local match with AI teammates. Choose Play, then Team Battle.'],
];

export function inbox(dialog: HTMLDialogElement, category: number, selected: number, claimed: boolean, status: string) {
  const list = category < 3;
  dialog.dataset.frame = list ? '37' : '40';
  if (!list) category -= 3;
  const root = document.createElement('div');
  root.id = 'inbox';
  dialog.replaceChildren(root);
  function tile(id: string, label: string, x: number, y: number, w: number, h: number, action = '') {
    const node = document.createElement(action ? 'button' : 'div');
    node.id = id;
    node.setAttribute('aria-label', label);
    node.style.cssText = `--x:${x};--y:${y};--w:${w};--h:${h}`;
    if (action) {
      const [key, value] = action.split(':');
      node.dataset[key] = value;
    } else node.setAttribute('role', 'img');
    root.append(node);
    return node;
  }
  const coins = player.coins.toLocaleString('en-US');
  const balance = tile('mailBalance',`${coins} Coins`,list ? 1178 : 1176,45,list ? 101 : 112,41);
  // Frame 40's balance tile already includes the 1,250 glyphs.
  if (list) balance.textContent = coins;
  else if (player.coins !== 1250) balance.appendChild(document.createElement('span')).textContent = coins;
  balance.style.fontSize = `${Math.min(2.2, 11 / coins.length)}cqw`;
  if (list) {
    tile('mailPlayer',player.name,160,45,150,36).textContent = player.name;
    const level = `Lv. ${player.level}`;
    tile('mailLevel',level,156,84,184,33).textContent = level;
    tile('mailRecharge','Earn Coins & Gems',1278,22,82,78,'page:10');
    ['Mail','News','System'].forEach((label,i) => {
      const tab = tile(`mailTab${i}`,label,320,224+i*75,190,i===2?74:75,`category:${i}`);
      tab.setAttribute('aria-pressed',String(category===i));
      if (category) tab.textContent = label;
    });
    const preview = tile('mailPreview',messages[selected][0],532,238,503,150,`mail:${selected}`);
    preview.dataset.category = String(category+3);
    preview.textContent = selected ? messages[selected].join('\n') : claimed ? 'Claimed' : messages[0][1];
    messages.forEach(([title],i) => {
      if (category && category !== i) return;
      const row = tile(`mailRow${i}`,title,532,388+(category?0:i)*55,503,55,`mail:${i}`);
      row.dataset.category = String(category+3);
      row.style.backgroundPositionY = `${-(388+i*55)*100/1376}cqw`;
    });
    const claim = tile('mailClaim','Claim All',595,628,205,49,'act:inbox') as HTMLButtonElement;
    if (claimed) {
      claim.disabled = true;
      claim.textContent = 'Claimed';
      claim.removeAttribute('aria-label');
    }
    tile('mailBack','Back',905,628,143,55,'page:-1');
    root.appendChild(document.createElement('output')).textContent = status;
    return;
  }
  tile('mailBack','Back',20,18,225,98,`category:${category}`);
  tile('mailRecharge','Earn Coins & Gems',1290,24,76,79,'page:10');
  const tabs = [210,548,818,1108];
  ['Mail','News','System'].forEach((label,i) => {
    const tab = tile(`mailTab${i}`,label,tabs[i],132,tabs[i+1]-tabs[i],78,`category:${i+3}`);
    tab.dataset.mail = String(i);
    tab.setAttribute('aria-pressed',String(category === i));
    if (category) tab.textContent = label.toUpperCase();
  });
  const rows = [230,353,468,581];
  messages.forEach(([title],i) => {
    const row = tile(`mailRow${i}`,title,230,rows[i],408,rows[i+1]-rows[i],`mail:${i}`);
    row.setAttribute('aria-pressed',String(selected === i));
    if (category && category !== i) row.hidden = true;
    if (selected && !i) {
      row.textContent = title;
      row.className = 'giftIdle';
    }
    if (selected && selected === i) row.className = 'current';
  });
  const [title, text] = messages[selected];
  const detail = tile('mailDetail',`${title}: ${text}`,655,235,495,415);
  if (selected) detail.textContent = `${title}\n\n${text}`;
  const claim = tile('mailClaim','Claim All',248,594,369,86,'act:inbox') as HTMLButtonElement;
  if (claimed) {
    claim.disabled = true;
    claim.textContent = `Claimed · ${player.seeds} Seeds`;
    claim.removeAttribute('aria-label');
  }
  const notice = document.createElement('output');
  notice.textContent = status;
  root.append(notice);
}
