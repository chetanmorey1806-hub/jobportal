// Phone / browser notifications (web push). The server side is api/deliver.js.
import { VAPID_PUBLIC_KEY } from '../config';
import { removePush, savePush } from './api';

const OFF = 'jn-push-off'; // the student turned notifications off on this device
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

const registration = async () => ('serviceWorker' in navigator ? (await navigator.serviceWorker.getRegistration()) || null : null);
const keyBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// 'on' | 'off' | 'blocked' (denied in the browser) | 'install' (iPhone: add to Home Screen first) | 'unsupported'
export async function pushState() {
  if (!('Notification' in window) || !('PushManager' in window)) return isIos() && !standalone() ? 'install' : 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  const reg = await registration();
  if (!reg) return 'unsupported';
  return Notification.permission === 'granted' && (await reg.pushManager.getSubscription()) && !localStorage.getItem(OFF) ? 'on' : 'off';
}

async function subscribe() {
  if (!(await registration())) throw new Error('Notifications are not available in this browser.');
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription())
    || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }));
  await savePush(sub.toJSON());
}

// Must run from a tap: browsers ask for permission only then.
export async function turnOnPush() {
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications are blocked. Allow them for jobnexa24.com in your browser settings.');
  await subscribe();
  localStorage.removeItem(OFF);
}

async function drop() {
  const sub = await (await registration())?.pushManager?.getSubscription();
  if (!sub) return;
  await removePush(sub.endpoint).catch(() => {});
  await sub.unsubscribe();
}
export async function turnOffPush() {
  localStorage.setItem(OFF, '1');
  await drop();
}

// On opening the app: link this phone to the student logged in now. Never asks for permission.
export async function syncPush() {
  try {
    if ('Notification' in window && 'PushManager' in window && Notification.permission === 'granted' && !localStorage.getItem(OFF)) await subscribe();
  } catch { /* not important */ }
}
// On logout: the next person on this phone must not see this student's notifications.
export async function unlinkPush() {
  try { await Promise.race([drop(), new Promise((r) => setTimeout(r, 3000))]); } catch { /* logout goes on */ }
}
