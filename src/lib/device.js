// Which device and browser the visitor is using, for the admin's Students list.
// Only rough labels plus the browser's user-agent text: no location, no tracking IDs.

function deviceName(ua) {
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android phone' : 'Android tablet';
  if (/CrOS/.test(ua)) return 'Chromebook';
  if (/Windows/.test(ua)) return 'Windows PC';
  if (/Macintosh|Mac OS X/.test(ua)) return 'Mac';
  if (/Linux/.test(ua)) return 'Linux PC';
  return 'Other device';
}

function browserName(ua) {
  if (/Edg(A|iOS)?\//.test(ua)) return 'Edge';
  if (/SamsungBrowser/.test(ua)) return 'Samsung Internet';
  if (/OPR\/|Opera/.test(ua)) return 'Opera';
  if (/Firefox|FxiOS/.test(ua)) return 'Firefox';
  if (/CriOS|Chrome\//.test(ua)) return 'Chrome';
  if (/Safari/.test(ua)) return 'Safari';
  return 'Browser';
}

// Opened from the installed app (home-screen PWA or the Play Store app), not a browser tab.
const isApp = () => window.matchMedia?.('(display-mode: standalone)').matches
  || navigator.standalone === true
  || document.referrer.startsWith('android-app://');

export async function deviceInfo() {
  const ua = navigator.userAgent || '';
  let model = '';
  try {
    // Chrome on Android can share the phone model (for example SM-A525F); other browsers skip this.
    model = (await navigator.userAgentData?.getHighEntropyValues?.(['model']))?.model || '';
  } catch { /* not allowed: fine */ }
  if (!model) {
    const m = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/);
    if (m && m[1] !== 'K') model = m[1].trim();
  }
  return {
    device: deviceName(ua),
    model: model.slice(0, 60) || null,
    browser: browserName(ua),
    app: Boolean(isApp()),
    user_agent: ua.slice(0, 400),
  };
}
