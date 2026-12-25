import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { STATUS, starters, topicOf, when } from '../config/enquiries';

const FILTERS = [['ALL', 'All'], ...Object.entries(STATUS).map(([k, s]) => [k, s.label])];
const line = 'px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap transition-colors';
const red = 'px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 whitespace-nowrap transition-colors';
const input = 'w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500';

const Tag = ({ status }) => <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[status].style}`}>{STATUS[status].label}</span>;

// Indian numbers without a country code still need one for WhatsApp
const whatsapp = (phone) => {
  const n = phone.replace(/\D/g, '').replace(/^0+/, '');
  return `https://wa.me/${n.length === 10 ? `91${n}` : n}`;
};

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
      <div className="flex gap-6 border-b border-slate-200">
        {[['reply', 'Reply by email'], ['note', 'Private note']].map(([k, label]) => (
          <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className={`-mb-px border-b-2 pb-2.5 text-sm font-semibold ${mode === k ? 'border-red-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{label}</button>
        ))}
      </div>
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

function Details({ enquiry: e, others, onChange, onDelete, onOpen, onBack }) {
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
  ].filter(([, v]) => v);
  // a demo form writes its message itself, and the facts above already show it
  const written = e.kind === 'demo' && e.message.startsWith('Demo request from the website') ? '' : e.message;

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="p-5 sm:p-6">
        <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 xl:hidden"><ArrowLeft className="h-4 w-4" /> All enquiries</button>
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
          <button type="button" onClick={() => onDelete(e)} className={`${line} ml-auto text-red-700!`}>Delete</button>
        </div>

        <dl className="mt-5 grid gap-x-8 border-t border-slate-200 text-sm sm:grid-cols-2">
          {facts.map(([k, v]) => <div key={k} className="border-b border-slate-100 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="mt-0.5 break-words font-medium text-slate-900">{v}</dd></div>)}
        </dl>
        {written && <div className="mt-5"><h3 className="text-sm text-slate-500">Message</h3><p className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-slate-900">{written}</p></div>}

        {others.length > 0 && (
          <div className="mt-5">
            <h3 className="text-sm text-slate-500">Other enquiries from this person</h3>
            <ul className="mt-1.5 space-y-1.5">{others.map((o) => <li key={o._id}><button type="button" onClick={() => onOpen(o._id)} className="text-left text-sm font-medium text-red-700 underline underline-offset-4">{topicOf(o)}, {when(o.createdAt)}</button></li>)}</ul>
          </div>
        )}

        {e.history.length > 0 && (
          <ol className="mt-6 space-y-3">
            {e.history.map((h) => (
              <li key={h._id} className={`rounded-lg border p-4 text-sm ${h.type === 'reply' ? 'border-slate-200 bg-slate-50' : 'border-amber-200 bg-amber-50'}`}>
                <p className="text-slate-600"><span className="font-semibold text-slate-900">{h.type === 'reply' ? 'Reply sent' : 'Private note'}</span> by {h.by}, {when(h.at, true)}</p>
                {h.subject && <p className="mt-2 font-medium text-slate-900">{h.subject}</p>}
                <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-slate-800">{h.text}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
      <Writer enquiry={e} onSaved={onChange} />
    </article>
  );
}

export default function Enquiries() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [params, setParams] = useSearchParams();

  const load = useCallback(async () => {
    try {
      setItems((await api.get('/admin/contact')).data.data.map((e) => ({ ...e, interests: e.interests ?? [], history: e.history ?? [] })));
      setState('ready');
    } catch {
      setState('error');
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const show = (id) => { setParams(id ? { open: id } : {}); window.scrollTo(0, 0); };
  const change = (row) => {
    setItems((all) => all.map((i) => (i._id === row._id ? row : i)));
    window.dispatchEvent(new Event('enquiries-changed'));
  };
  const remove = async (e) => {
    if (!window.confirm(`Delete the enquiry from ${e.name}, with its replies and notes? This cannot be undone. To keep it, set the status to Closed.`)) return;
    try {
      await api.delete(`/admin/contact/${e._id}`);
      setItems((all) => all.filter((i) => i._id !== e._id));
      window.dispatchEvent(new Event('enquiries-changed'));
      show(null);
      toast.success('Enquiry deleted');
    } catch {
      toast.error('The enquiry could not be deleted. Please try again.');
    }
  };

  if (state === 'loading') return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-red-600" /></div>;
  if (state === 'error') return <div className="space-y-4"><h1 className="text-2xl font-bold text-slate-900">Enquiries</h1><p className="text-slate-600">The enquiries could not be loaded.</p><button type="button" onClick={load} className={line}>Try again</button></div>;

  const query = search.trim().toLowerCase();
  const shown = items.filter((e) => (filter === 'ALL' || e.status === filter) && (!query || [e.name, e.email, e.phone, e.school, e.subject, e.about, e.message].some((v) => v?.toLowerCase().includes(query))));
  const open = items.find((e) => e._id === params.get('open'));

  return (
    <div className="space-y-6">
      <div className={open ? 'max-xl:hidden' : ''}>
        <h1 className="text-2xl font-bold text-slate-900">Enquiries</h1>
        <p className="mt-1 text-sm text-slate-600">Demo requests and messages from the website, newest first</p>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[380px_1fr]">
        <div className={`space-y-4 ${open ? 'max-xl:hidden' : ''}`}>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, school, phone or words" aria-label="Search enquiries" className={input} />
          <div className="flex flex-wrap gap-2">
            {FILTERS.map(([k, label]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`rounded-lg border px-2.5 py-1.5 text-sm font-medium ${filter === k ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}>
                {label} {k === 'ALL' ? items.length : items.filter((e) => e.status === k).length}
              </button>
            ))}
          </div>
          {shown.length === 0 ? <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{items.length ? 'No enquiry matches.' : 'No enquiries yet. New ones from the website will show here.'}</p> : (
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white xl:max-h-[calc(100vh-290px)] xl:overflow-y-auto">
              {shown.map((e) => (
                <li key={e._id}>
                  <button type="button" onClick={() => show(e._id)} aria-current={open?._id === e._id ? 'true' : undefined} className={`block w-full border-l-4 px-4 py-3.5 text-left ${open?._id === e._id ? 'border-red-600 bg-slate-100' : 'border-transparent hover:bg-slate-50'}`}>
                    <span className="flex items-start justify-between gap-3"><span className={`min-w-0 break-words text-slate-900 ${e.status === 'NEW' ? 'font-bold' : 'font-medium'}`}>{e.name}</span><Tag status={e.status} /></span>
                    {e.school && <span className="mt-0.5 block truncate text-sm text-slate-700">{e.school}</span>}
                    <span className="mt-0.5 flex justify-between gap-3 text-sm text-slate-500"><span className="truncate">{topicOf(e)}</span><span className="shrink-0">{when(e.createdAt)}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {open
          ? <Details key={open._id} enquiry={open} others={items.filter((o) => o._id !== open._id && o.email === open.email)} onChange={change} onDelete={remove} onOpen={show} onBack={() => show(null)} />
          : <p className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-600 max-xl:hidden">Choose an enquiry to read and answer it.</p>}
      </div>
    </div>
  );
}
