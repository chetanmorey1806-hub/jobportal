import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Info, Landmark } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EXAMS, GROUPS, LEVELS, NOTICE_SITES, eligible, levelFor } from '../data/govt';
import { useLang } from '../i18n';

export default function GovtJobs() {
  const { user } = useAuth();
  const { t, pick } = useLang();
  const [params, setParams] = useSearchParams();
  const group = GROUPS.includes(params.get('g')) ? params.get('g') : '';
  // Start from the student's own education when we know it.
  const [level, setLevel] = useState(() => levelFor(user?.qualification));

  const setGroup = (g) => setParams(g ? { g } : {}, { replace: true });
  const list = EXAMS.filter((e) => (!group || e.group === group) && eligible(e, level));

  return (
    <>
      <div className="band">
        <div className="wrap">
          <h1>{t('govt.title')}</h1>
          <p>{t('govt.sub')}</p>
        </div>
      </div>
      <div className="wrap lift">
        <div className="tabs" role="group" aria-label={t('govt.type')}>
          <button type="button" aria-pressed={!group} onClick={() => setGroup('')}>{t('govt.all')}</button>
          {GROUPS.map((g) => <button type="button" key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{t(`govt.g.${g}`)}</button>)}
        </div>

        <div className="govt-filter">
          <label htmlFor="govt-level">{t('govt.myEdu')}</label>
          <select id="govt-level" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">{t('govt.anyEdu')}</option>
            {LEVELS.map((l) => <option key={l} value={l}>{t(`edu.${l}`)}</option>)}
          </select>
          <span className="muted" role="status">{t('govt.count', { n: list.length })}</span>
        </div>

        <p className="govt-note"><Info size={18} />{t('govt.disclaimer')}</p>

        <div className="grid govt-grid">
          {list.map((e) => (
            <article key={e.id} className="card govt-card">
              <div className="govt-head">
                <span className="govt-ic"><Landmark size={22} /></span>
                <div>
                  <h2>{e.name}</h2>
                  <span className="muted">{e.body}</span>
                </div>
              </div>
              <p>{pick(e.posts)}</p>
              <dl className="govt-facts">
                <div><dt>{t('govt.edu')}</dt><dd>{t(`edu.${e.need}`)}</dd></div>
                <div><dt>{t('govt.age')}</dt><dd>{e.age ? t('govt.years', { n: e.age }) : t('govt.noAge')}</dd></div>
              </dl>
              <ol className="govt-stages" aria-label={t('govt.stages')}>
                {e.stages.map((s) => <li key={s}>{t(`stage.${s}`)}</li>)}
              </ol>
              <a className="btn ghost small" href={e.site} target="_blank" rel="noopener noreferrer">
                {t('govt.official')}<ExternalLink size={16} />
              </a>
            </article>
          ))}
        </div>
        {!list.length && <p className="empty">{t('govt.none')}</p>}

        <section>
          <div className="sec-head"><h2>{t('govt.notices')}</h2></div>
          <div className="grid">
            {NOTICE_SITES.map((n) => (
              <a key={n.site} className="card notice-link" href={n.site} target="_blank" rel="noopener noreferrer">
                <span><b>{n.name}</b><span className="muted">{pick(n.about)}</span></span>
                <ExternalLink size={18} />
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
