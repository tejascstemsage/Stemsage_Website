import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { input, line, when } from '../../config/ui';

export const Tag = ({ status }) => <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${status.style}`}>{status.label}</span>;

export const Back = ({ onClick, children }) => <button type="button" onClick={onClick} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 xl:hidden"><ArrowLeft className="h-4 w-4" /> {children}</button>;

export const Facts = ({ rows }) => (
  <dl className="mt-5 grid gap-x-8 border-t border-slate-200 text-sm sm:grid-cols-2">
    {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="border-b border-slate-100 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="mt-0.5 whitespace-pre-line break-words font-medium text-slate-900">{v}</dd></div>)}
  </dl>
);

/* What was sent, changed or noted. title(h) names an entry. */
export const History = ({ items, title }) => items.length > 0 && (
  <ol className="mt-6 space-y-3">
    {items.map((h) => (
      <li key={h._id} className={`rounded-lg border p-4 text-sm ${h.type === 'note' ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-slate-50'}`}>
        <p className="text-slate-600"><span className="font-semibold text-slate-900">{h.type === 'note' ? 'Private note' : title(h)}</span> by {h.by}, {when(h.at, true)}</p>
        {h.subject && <p className="mt-2 font-medium text-slate-900">{h.subject}</p>}
        <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-slate-800">{h.text}</p>
      </li>
    ))}
  </ol>
);

export const Tabs = ({ items, value, onChange }) => (
  <div className="flex gap-6 border-b border-slate-200">
    {items.map(([k, label]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className={`-mb-px border-b-2 pb-2.5 text-sm font-semibold ${value === k ? 'border-red-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{label}</button>)}
  </div>
);

/* A list on the left and the chosen item on the right; on a small screen one at a time.
   endpoint: under /admin. fresh: the status nobody has worked on yet.
   summary(row): { name, second, topic }. words(row): what the search looks in.
   more: extra filters, [key, label, test(row)].
   children({ item, items, change, remove, show }): the open item. */
export default function Inbox({ title, intro, noun, endpoint, statuses, fresh, tidy, summary, words, more = [], children }) {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [params, setParams] = useSearchParams();

  const load = useCallback(async () => {
    try {
      setItems((await api.get(`/admin/${endpoint}`)).data.data.map(tidy));
      setState('ready');
    } catch {
      setState('error');
    }
  }, [endpoint, tidy]);
  useEffect(() => {
    load();
  }, [load]);

  const show = (id) => { setParams(id ? { open: id } : {}); window.scrollTo(0, 0); };
  const changed = () => window.dispatchEvent(new Event('inbox-changed')); // the numbers in the menu
  const change = (row) => {
    setItems((all) => all.map((i) => (i._id === row._id ? tidy(row) : i)));
    changed();
  };
  const remove = async (row, question) => {
    if (!window.confirm(question)) return;
    try {
      await api.delete(`/admin/${endpoint}/${row._id}`);
      setItems((all) => all.filter((i) => i._id !== row._id));
      changed();
      show(null);
      toast.success(`The ${noun} is deleted`);
    } catch {
      toast.error(`The ${noun} could not be deleted. Please try again.`);
    }
  };

  if (state === 'loading') return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-red-600" /></div>;
  if (state === 'error') return <div className="space-y-4"><h1 className="text-2xl font-bold text-slate-900">{title}</h1><p className="text-slate-600">This page could not be loaded.</p><button type="button" onClick={load} className={line}>Try again</button></div>;

  const query = search.trim().toLowerCase();
  const filters = [['all', 'All', () => true], ...more, ...Object.entries(statuses).map(([k, s]) => [k, s.label, (e) => e.status === k])];
  const test = filters.find(([k]) => k === filter)[2];
  const shown = items.filter((e) => test(e) && (!query || words(e).some((v) => v?.toLowerCase().includes(query))));
  const open = items.find((e) => e._id === params.get('open'));

  return (
    <div className="space-y-6">
      <div className={open ? 'max-xl:hidden' : ''}>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{intro}</p>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[380px_1fr]">
        <div className={`min-w-0 space-y-4 ${open ? 'max-xl:hidden' : ''}`}>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone or words" aria-label={`Search ${title.toLowerCase()}`} className={input} />
          <div className="flex flex-wrap gap-2">
            {filters.map(([k, label, is]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={`rounded-lg border px-2.5 py-1.5 text-sm font-medium ${filter === k ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}>
                {label} {items.filter(is).length}
              </button>
            ))}
          </div>
          {shown.length === 0 ? <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{items.length ? `No ${noun} matches.` : `No ${title.toLowerCase()} yet. New ones from the website will show here.`}</p> : (
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white xl:max-h-[calc(100vh-290px)] xl:overflow-y-auto">
              {shown.map((e) => {
                const s = summary(e);
                return (
                  <li key={e._id}>
                    <button type="button" onClick={() => show(e._id)} aria-current={open?._id === e._id ? 'true' : undefined} className={`block w-full border-l-4 px-4 py-3.5 text-left ${open?._id === e._id ? 'border-red-600 bg-slate-100' : 'border-transparent hover:bg-slate-50'}`}>
                      <span className="flex items-start justify-between gap-3"><span className={`min-w-0 break-words text-slate-900 ${e.status === fresh ? 'font-bold' : 'font-medium'}`}>{s.name}</span><Tag status={statuses[e.status]} /></span>
                      {s.second && <span className="mt-0.5 block truncate text-sm text-slate-700">{s.second}</span>}
                      <span className="mt-0.5 flex justify-between gap-3 text-sm text-slate-500"><span className="truncate">{s.topic}</span><span className="shrink-0">{when(e.createdAt)}</span></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {open
          ? children({ item: open, items, change, remove, show })
          : <p className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-600 max-xl:hidden">Choose an {noun} to open it.</p>}
      </div>
    </div>
  );
}
