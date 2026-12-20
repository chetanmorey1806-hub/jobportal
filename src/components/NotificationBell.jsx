import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { unreadNotifications } from '../lib/api';

// Bell in the header with the number of unread notifications.
export default function NotificationBell({ userId }) {
  const [n, setN] = useState(0);
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/notifications') { setN(0); return undefined; } // opening the page marks all as read
    let alive = true;
    const load = () => {
      if (document.visibilityState === 'visible') unreadNotifications(userId).then((x) => alive && setN(x)).catch(() => {});
    };
    load();
    document.addEventListener('visibilitychange', load);
    return () => { alive = false; document.removeEventListener('visibilitychange', load); };
  }, [userId, pathname]);
  return (
    <Link to="/notifications" className="bell" aria-label={n ? `Notifications, ${n} new` : 'Notifications'}>
      <Bell size={22} />
      {n > 0 && <span className="bell-n" aria-hidden="true">{n > 9 ? '9+' : n}</span>}
    </Link>
  );
}
