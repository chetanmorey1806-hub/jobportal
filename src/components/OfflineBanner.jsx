import { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

// Says so when the internet drops, and briefly when it comes back.
export default function OfflineBanner() {
  const [state, setState] = useState(() => (navigator.onLine === false ? 'off' : 'on'));
  useEffect(() => {
    let timer;
    const off = () => { clearTimeout(timer); setState('off'); };
    const on = () => { setState((s) => (s === 'off' ? 'back' : s)); timer = setTimeout(() => setState('on'), 3000); };
    window.addEventListener('offline', off);
    window.addEventListener('online', on);
    return () => { clearTimeout(timer); window.removeEventListener('offline', off); window.removeEventListener('online', on); };
  }, []);
  return (
    <div role="status" aria-live="polite" className="net-wrap">
      {state !== 'on' && (
        <div className={`net net-${state}`} key={state}>
          {state === 'off' ? <><WifiOff size={17} />You're offline. Some things may not load.</> : <><Wifi size={17} />Back online</>}
        </div>
      )}
    </div>
  );
}
