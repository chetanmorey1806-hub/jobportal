import { useState } from 'react';
import { Copy, Download, FileText, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { coverLetter, coverLetterPdf, resumeDraft } from '../lib/coverLetter';
import Dialog from './Dialog';

function LetterDialog({ job, text, onClose }) {
  const { user, notify } = useAuth();
  const make = () => coverLetter(job, user, text);
  const [letter, setLetter] = useState(make);
  const [busy, setBusy] = useState(false);
  const fromDraft = Boolean(resumeDraft(user));

  const copy = async () => {
    try { await navigator.clipboard.writeText(letter); notify('Cover letter copied'); } catch { notify('Could not copy. Select the text and copy it.'); }
  };
  const pdf = async () => {
    setBusy(true);
    try { await coverLetterPdf(letter, user?.name || 'Cover', job); } catch { notify('Could not make the PDF. Please try again.'); }
    setBusy(false);
  };

  return (
    <Dialog title="Cover letter" onClose={onClose}>
      <p className="apply-job"><strong>{job.title}</strong><br />{job.company}</p>
      <p className="hint">
        Written from {fromDraft ? 'your resume' : 'your profile'}. Read it, change anything that is not true, and add one line about why you like this company.
        {!fromDraft && <> For a better letter, fill in the <Link to="/resume">Resume builder</Link> first.</>}
      </p>
      <label className="field cl-field">Your letter
        <textarea rows={14} value={letter} onChange={(e) => setLetter(e.target.value)} />
      </label>
      <div className="actions cl-actions">
        <button type="button" className="btn" onClick={pdf} disabled={busy || !letter.trim()}><Download size={17} />{busy ? 'Making PDF…' : 'Download PDF'}</button>
        <button type="button" className="btn ghost" onClick={copy}><Copy size={17} />Copy</button>
        <button type="button" className="text-link" onClick={() => setLetter(make())}><RotateCcw size={15} />Start again</button>
      </div>
    </Dialog>
  );
}

// "Write a cover letter" button for a job. Hidden for company accounts.
export default function CoverLetter({ job, text }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  if (user?.role === 'employer') return null;
  return (
    <>
      <button type="button" className="cl-btn" onClick={() => setOpen(true)}>
        <FileText size={18} /><span><b>Write a cover letter</b><small>Made from your resume for this job. Edit, copy or download as PDF.</small></span>
      </button>
      {open && <LetterDialog job={job} text={text} onClose={() => setOpen(false)} />}
    </>
  );
}
