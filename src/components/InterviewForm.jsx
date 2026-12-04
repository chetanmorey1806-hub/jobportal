import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { TOPICS, topicFor } from '../data/prep';
import { toKey } from '../lib/dates';
import { checkWhen } from '../lib/interviews';
import Dialog from './Dialog';
import Input from './Input';

const EMPTY = { company: '', title: '', date: '', time: '', mode: 'In person', place: '', topic: '' };

export default function InterviewForm({ item, onClose }) {
  const { saveInterview, notify } = useAuth();
  const [f, setF] = useState(item ? { ...EMPTY, ...item, topic: TOPICS.find((t) => t.id === item.topic)?.name || '' } : EMPTY);
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');
  const bind = (name) => ({ name, value: f[name], error: errors[name], onChange: (e) => { setF({ ...f, [name]: e.target.value }); if (errors[name]) setErrors({ ...errors, [name]: '' }); } });

  const submit = (e) => {
    e.preventDefault();
    const found = {};
    if (!f.company.trim()) found.company = 'Enter the company name.';
    if (!f.title.trim()) found.title = 'Enter the job role.';
    Object.assign(found, checkWhen(f.date, f.time));
    setErrors(found);
    if (Object.keys(found).length) return;
    const topic = TOPICS.find((t) => t.name === f.topic)?.id || topicFor(f.title);
    try {
      saveInterview({ ...f, company: f.company.trim(), title: f.title.trim(), place: f.place.trim(), mode: f.mode || 'In person', topic });
      notify('Interview saved');
      onClose();
    } catch (err) { setFail(err.message); }
  };

  return (
    <Dialog title={item ? 'Edit interview' : 'Add interview'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Input label="Company" {...bind('company')} />
        <Input label="Job role" {...bind('title')} />
        <div className="two-col">
          <Input label="Date" type="date" min={toKey(new Date())} {...bind('date')} />
          <Input label="Time" type="time" min="06:00" max="22:00" {...bind('time')} />
        </div>
        <Input label="Interview type" options={['In person', 'Video call', 'Phone call']} {...bind('mode')} />
        <Input label="Address or meeting link (optional)" {...bind('place')} />
        <Input label="Prepare for (optional)" options={TOPICS.map((t) => t.name)} hint="Left empty, it is picked from the job role." {...bind('topic')} />
        {fail && <p className="error" role="alert">{fail}</p>}
        <button className="btn block">Save interview</button>
      </form>
    </Dialog>
  );
}
