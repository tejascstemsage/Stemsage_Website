import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Inbox, { Back, Facts, History, Tabs } from '../components/shared/Inbox';
import { STATUS, starters, tidy, topicOf } from '../config/enquiries';
import { input, line, red, when, whatsapp } from '../config/ui';

/* Write a reply (goes out by email) or a private note. */
function Writer({ enquiry, onSaved }) {
  const { user } = useAuth();
  const [mode, setMode] = useState('reply');
  const [subject, setSubject] = useState(enquiry.kind === 'demo' ? 'Your STEMSAGE demo' : `Re: ${enquiry.subject}`);
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const reply = mode === 'reply';

  const start = (s) => {
    if (text.trim() && !window.confirm('Replace the words you have written?')) return;
    setSubject(s.subject);
    setText(s.text);
  };
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post(`/admin/contact/${enquiry._id}/${reply ? 'reply' : 'notes'}`, reply ? { subject, text } : { text: note });
      toast.success(res.data.message);
      if (reply) setText(''); else setNote('');
      onSaved(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No answer from the server. Reload the page to check before you send again.');
    }
    setBusy(false);
  };

  return (
    <form onSubmit={save} className="space-y-3 border-t border-slate-200 bg-slate-50 p-5 sm:p-6">
      <Tabs items={[['reply', 'Reply by email'], ['note', 'Private note']]} value={mode} onChange={setMode} />
      {reply ? (
        <>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-sm text-slate-600">Start with:</span>
            {starters(enquiry, user?.name || 'STEMSAGE Team').map((s) => <button key={s.label} type="button" onClick={() => start(s)} className={line}>{s.label}</button>)}
          </div>
          <input aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} required className={input} />
          <textarea aria-label="Your reply" value={text} onChange={(e) => setText(e.target.value)} rows={9} maxLength={5000} required placeholder={`Write to ${enquiry.name}`} className={input} />
        </>
      ) : (
        <textarea aria-label="Private note" value={note} onChange={(e) => setNote(e.target.value)} rows={4} maxLength={5000} required placeholder="Called today. They want to start in June." className={input} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{reply ? <>Goes to <span className="break-all font-medium text-slate-900">{enquiry.email}</span>. Their answer comes to support@stemsage.cc.</> : 'Only admins can see notes.'}</p>
        <button type="submit" disabled={busy} className={red}>{busy ? 'Please wait…' : reply ? 'Send Reply' : 'Save Note'}</button>
      </div>
    </form>
  );
}

function Details({ enquiry: e, others, onChange, onDelete, onOpen }) {
  const [busy, setBusy] = useState(false);
  const setStatus = async (status) => {
    setBusy(true);
    try {
      onChange((await api.patch(`/admin/contact/${e._id}/status`, { status })).data.data);
      toast.success(`Moved to ${STATUS[status].label}`);
    } catch {
      toast.error('The status could not be changed. Please try again.');
    }
    setBusy(false);
  };
  const facts = [
    ['School', e.school],
    ['Wants to see', e.interests.join(', ')],
    ['Asked about', e.about],
    ['Subject', e.kind === 'demo' ? '' : e.subject],
    ['Phone', e.phone && <a href={`tel:${e.phone}`} className="hover:underline">{e.phone}</a>],
    ['Email', <a key="m" href={`mailto:${e.email}`} className="break-all hover:underline">{e.email}</a>],
    ['Received', when(e.createdAt, true)],
    ['Sent from', e.kind === 'demo' ? 'Home page, Book a Demo' : 'Contact page'],
  ];
  // a demo form writes its message itself, and the facts above already show it
  const written = e.kind === 'demo' && e.message.startsWith('Demo request from the website') ? '' : e.message;

  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="p-5 sm:p-6">
        <Back onClick={() => onOpen(null)}>All enquiries</Back>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h2 className="break-words text-xl font-bold text-slate-900">{e.name}</h2>
            <p className="mt-0.5 text-slate-600">{topicOf(e)}</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">Status
            <select value={e.status} disabled={busy} onChange={(x) => setStatus(x.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500">
              {Object.entries(STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {e.phone && <a href={`tel:${e.phone}`} className={line}>Call</a>}
          {e.phone && <a href={whatsapp(e.phone)} target="_blank" rel="noopener noreferrer" className={line}>WhatsApp</a>}
          <button type="button" onClick={() => onDelete(e, `Delete the enquiry from ${e.name}, with its replies and notes? This cannot be undone. To keep it, set the status to Closed.`)} className={`${line} ml-auto text-red-700!`}>Delete</button>
        </div>

        <Facts rows={facts} />
        {written && <div className="mt-5"><h3 className="text-sm text-slate-500">Message</h3><p className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-slate-900">{written}</p></div>}

        {others.length > 0 && (
          <div className="mt-5">
            <h3 className="text-sm text-slate-500">Other enquiries from this person</h3>
            <ul className="mt-1.5 space-y-1.5">{others.map((o) => <li key={o._id}><button type="button" onClick={() => onOpen(o._id)} className="text-left text-sm font-medium text-red-700 underline underline-offset-4">{topicOf(o)}, {when(o.createdAt)}</button></li>)}</ul>
          </div>
        )}

        <History items={e.history} title={() => 'Reply sent'} />
      </div>
      <Writer enquiry={e} onSaved={onChange} />
    </article>
  );
}

const summary = (e) => ({ name: e.name, second: e.school, topic: topicOf(e) });
const words = (e) => [e.name, e.email, e.phone, e.school, e.subject, e.about, e.message];

export default function Enquiries() {
  return (
    <Inbox title="Enquiries" intro="Demo requests and messages from the website, newest first" noun="enquiry" endpoint="contact" statuses={STATUS} fresh="NEW" tidy={tidy} summary={summary} words={words}>
      {({ item, items, change, remove, show }) => (
        <Details key={item._id} enquiry={item} others={items.filter((o) => o._id !== item._id && o.email === item.email)} onChange={change} onDelete={remove} onOpen={show} />
      )}
    </Inbox>
  );
}
