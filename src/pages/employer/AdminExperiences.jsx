import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, Trash2, Undo2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminDeleteExperience, adminExperiences, adminSetExperience } from '../../lib/api';
import { ExperienceCard } from '../Experiences';
import { dateTime } from './AdminStudents';

const VIEWS = [['pending', 'Waiting'], ['approved', 'Published'], ['rejected', 'Not published']];

// Admin → Experiences: check what students wrote before everyone sees it.
export default function AdminExperiences({ onChange }) {
  const { notify } = useAuth();
  const [view, setView] = useState('pending');
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState('');

  const load = useCallback(() => { setList(null); adminExperiences(view).then(setList).catch((e) => { notify(e.message); setList([]); }); }, [view, notify]);
  useEffect(load, [load]);

  const run = async (id, fn, msg) => {
    setBusy(id);
    try { await fn(); notify(msg); load(); onChange?.(); } catch (e) { notify(e.message); }
    setBusy('');
  };
  const reject = (x) => {
    const reason = window.prompt('Why is it not published? The student sees this. (optional)', 'It has personal details or is not about the interview.');
    if (reason !== null) run(x.id, () => adminSetExperience(x.id, 'rejected', reason), 'Not published');
  };

  return (
    <>
      <div className="tabs" role="group" aria-label="Experiences">
        {VIEWS.map(([v, t]) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{t}</button>)}
      </div>
      {!list ? <p className="empty" role="status">Loading…</p>
        : list.length === 0 ? <p className="muted">{view === 'pending' ? 'Nothing to check. All caught up.' : 'Nothing here.'}</p>
          : (
            <div className="ex-grid">
              {list.map((x) => (
                <div key={x.id} className="ex-admin">
                  <ExperienceCard x={{ ...x, author: `${x.student}${x.reg_no ? ` (${x.reg_no})` : ''}${x.show_name ? '' : ' · name hidden'}` }} />
                  <p className="muted ex-admin-who"><Mail size={13} /> {x.email} · {dateTime(x.created_at)}</p>
                  {x.reject_reason && <p className="muted">Reason: {x.reject_reason}</p>}
                  <div className="actions">
                    {view !== 'approved' && <button type="button" className="btn small" disabled={busy === x.id} onClick={() => run(x.id, () => adminSetExperience(x.id, 'approved'), 'Published')}><Check size={16} />Publish</button>}
                    {view !== 'rejected' && <button type="button" className="btn ghost small" disabled={busy === x.id} onClick={() => reject(x)}>{view === 'approved' ? <Undo2 size={16} /> : <X size={16} />}{view === 'approved' ? 'Unpublish' : 'Do not publish'}</button>}
                    <button type="button" className="btn ghost small" disabled={busy === x.id} onClick={() => window.confirm('Delete this experience for good?') && run(x.id, () => adminDeleteExperience(x.id), 'Deleted')}><Trash2 size={16} />Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
    </>
  );
}
