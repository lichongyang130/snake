// In-game confirm/alert popup (styled after dialog-art.png). Promise-based
// replacements for native confirm()/alert() so purchases and notices share
// the game's own UI instead of the browser's system dialogs.
export interface ConfirmOptions {
  title?: string;
  message: string;
  icon?: string;
  price?: string;
  confirmLabel?: string;
  cancelLabel?: string | null;
}
let settle: ((value: boolean) => void) | null = null;
function close(value: boolean) {
  const dlg = document.getElementById('confirmBox') as HTMLDialogElement;
  if (dlg.open) dlg.close();
  settle?.(value);
  settle = null;
}
function open(opts: ConfirmOptions): Promise<boolean> {
  const dlg = document.getElementById('confirmBox') as HTMLDialogElement;
  document.getElementById('confirmTitle')!.textContent = opts.title ?? '';
  document.getElementById('confirmItem')!.innerHTML = opts.price
    ? `${opts.icon ? `<span class="ci">${opts.icon}</span>` : ''}<span class="cp">${opts.price}</span>`
    : '';
  document.getElementById('confirmMessage')!.textContent = opts.message;
  const yes = document.getElementById('confirmYes')!;
  const no = document.getElementById('confirmNo')!;
  yes.querySelector('.lb')!.textContent = opts.confirmLabel ?? 'OK';
  (no as HTMLElement).style.display = opts.cancelLabel === null ? 'none' : '';
  no.querySelector('.lb')!.textContent = opts.cancelLabel ?? 'Cancel';
  dlg.classList.toggle('noitem', !opts.price);
  if (!dlg.open) dlg.showModal();
  return new Promise((resolve) => { settle = resolve; });
}
export function confirmBox(opts: ConfirmOptions): Promise<boolean> {
  return open({ cancelLabel: 'Cancel', ...opts });
}
export function alertBox(opts: Omit<ConfirmOptions, 'cancelLabel'>): Promise<void> {
  return open({ ...opts, cancelLabel: null }).then(() => undefined);
}
document.getElementById('confirmYes')?.addEventListener('click', () => close(true));
document.getElementById('confirmNo')?.addEventListener('click', () => close(false));
const box = document.getElementById('confirmBox') as HTMLDialogElement | null;
box?.addEventListener('cancel', (e) => { e.preventDefault(); close(false); });
box?.addEventListener('click', (e) => { if (e.target === box) close(false); });
