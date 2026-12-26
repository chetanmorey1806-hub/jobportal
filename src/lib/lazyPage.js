import { lazy } from 'react';

// Pages are downloaded when first opened. If that download fails (a new version was deployed and the
// old file is gone, the dev server restarted, or the network dropped), reload once to get fresh files
// instead of leaving a blank page. If it fails again, PageError shows a retry button.
const KEY = 'jn-page-reload';

export function lazyPage(load) {
  return lazy(() => load()
    .then((m) => { sessionStorage.removeItem(KEY); return m; })
    .catch((err) => {
      if (!sessionStorage.getItem(KEY)) {
        sessionStorage.setItem(KEY, '1');
        window.location.reload();
        return new Promise(() => {}); // keep the loader on screen until the reload
      }
      throw err;
    }));
}
