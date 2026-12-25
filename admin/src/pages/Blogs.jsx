import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

/* A post nobody has approved yet has never had a publish date. */
const statusOf = (b) => (b.published ? 'live' : b.publishedAt ? 'hidden' : 'waiting');
const STATUS = {
  waiting: { label: 'Waiting for approval', style: 'bg-amber-100 text-amber-800' },
  live: { label: 'On the website', style: 'bg-green-100 text-green-800' },
  hidden: { label: 'Hidden', style: 'bg-slate-200 text-slate-700' },
};
const FILTERS = [['waiting', 'Waiting'], ['live', 'On the website'], ['hidden', 'Hidden'], ['all', 'All']];
const TOPICS = ['Robotics', 'Electronics', 'Programming', 'IoT', '3D Design', 'Teaching'];
const EMPTY = { title: '', category: '', content: '', coverImage: '' };
const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const line = 'px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap transition-colors';
const red = 'px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 whitespace-nowrap transition-colors';
const input = 'mt-1.5 w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500';

function Editor({ post, onDone, onCancel }) {
  const [values, setValues] = useState(() => (post ? { title: post.title, category: post.category, content: post.content, coverImage: post.coverImage || '' } : EMPTY));
  const [busy, setBusy] = useState('');
  const topics = values.category && !TOPICS.includes(values.category) ? [values.category, ...TOPICS] : TOPICS;
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('This photo is over 5 MB. Please choose a smaller one.'); return; }
    setBusy('photo');
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await api.post('/admin/upload-image', body);
      setValues((v) => ({ ...v, coverImage: res.data.data.url }));
    } catch {
      toast.error('The photo could not be uploaded. Please try again.');
    }
    setBusy('');
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy('save');
    try {
      const res = post ? await api.put(`/admin/blogs/${post._id}`, values) : await api.post('/admin/blogs', values);
      toast.success(post ? 'Changes saved' : 'Your post is on the website');
      onDone(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'The post could not be saved. Please try again.');
      setBusy('');
    }
  };

  return (
    <form onSubmit={save} className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">{post ? 'Edit Post' : 'Write a Post'}</h1>
      <label className="block text-sm font-medium text-slate-700">Title<input required maxLength={120} value={values.title} onChange={set('title')} className={input} /></label>
      <label className="block text-sm font-medium text-slate-700">Topic
        <select required value={values.category} onChange={set('category')} className={input}><option value="">Choose a topic</option>{topics.map((t) => <option key={t}>{t}</option>)}</select>
      </label>
      <div>
        <label className="block text-sm font-medium text-slate-700">Post<textarea required rows={16} maxLength={20000} value={values.content} onChange={set('content')} className={`${input} leading-relaxed`} /></label>
        <p className="mt-1.5 text-sm text-slate-500">Leave an empty line between paragraphs. Start a line with ## to make it a heading, or with - to make a list.</p>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-700">Photo (optional)</p>
        {values.coverImage && <img src={values.coverImage} alt="Photo for this post" className="mt-2 w-64 rounded-lg border border-slate-200" />}
        <div className="mt-2 flex flex-wrap gap-2">
          <label className={`${line} cursor-pointer focus-within:ring-2 focus-within:ring-red-500`}>{busy === 'photo' ? 'Uploading...' : values.coverImage ? 'Change photo' : 'Choose photo'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busy)} onChange={upload} className="sr-only" /></label>
          {values.coverImage && <button type="button" onClick={() => setValues((v) => ({ ...v, coverImage: '' }))} className={line}>Remove photo</button>}
        </div>
      </div>
      <div className="flex gap-3 border-t border-slate-200 pt-5">
        <button type="submit" disabled={Boolean(busy)} className={red}>{busy === 'save' ? 'Saving...' : post ? 'Save Changes' : 'Publish'}</button>
        <button type="button" onClick={onCancel} className={line}>Cancel</button>
      </div>
    </form>
  );
}

export default function Blogs() {
  const [posts, setPosts] = useState([]);
  const [state, setState] = useState('loading');
  const [filter, setFilter] = useState(null); // null: start on the waiting posts if there are any
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState('');
  const [editing, setEditing] = useState(null); // a post, or "new"
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/admin/blogs');
      setPosts(res.data.data);
      setState('ready');
    } catch {
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = { all: posts.length, waiting: 0, live: 0, hidden: 0 };
  posts.forEach((b) => { counts[statusOf(b)] += 1; });
  const tab = filter ?? (counts.waiting ? 'waiting' : 'all');
  const query = search.trim().toLowerCase();
  const shown = posts.filter((b) => (tab === 'all' || statusOf(b) === tab) && (!query || [b.title, b.category, b.author?.name, b.author?.email].some((v) => v?.toLowerCase().includes(query))));

  const publish = async (post, published) => {
    setBusy(post._id);
    try {
      const res = await api.patch(`/admin/blogs/${post._id}/publish`, { published });
      setPosts((all) => all.map((b) => (b._id === post._id ? { ...b, published: res.data.data.published, publishedAt: res.data.data.publishedAt } : b)));
      toast.success(published ? 'The post is on the website now' : 'The post is hidden from the website');
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
    setBusy('');
  };

  const remove = async (post) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setBusy(post._id);
    try {
      await api.delete(`/admin/blogs/${post._id}`);
      setPosts((all) => all.filter((b) => b._id !== post._id));
      toast.success('Post deleted');
    } catch {
      toast.error('The post could not be deleted. Please try again.');
    }
    setBusy('');
  };

  if (state === 'loading') {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }
  if (state === 'error') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Blogs</h1>
        <p className="text-slate-600">The posts could not be loaded.</p>
        <button type="button" onClick={load} className={line}>Try again</button>
      </div>
    );
  }
  if (editing) {
    return <Editor post={editing === 'new' ? null : editing} onCancel={() => setEditing(null)} onDone={() => { setEditing(null); load(); }} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Blogs</h1>
          <p className="text-slate-500 mt-1">Posts from website users show on the blog only after you approve them.</p>
        </div>
        <button type="button" onClick={() => setEditing('new')} className={red}>Write a Post</button>
      </div>

      <div className="flex flex-col xl:flex-row xl:items-center gap-3">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, topic or writer" aria-label="Search posts"
          className="w-full xl:w-80 px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" />
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={tab === key} onClick={() => setFilter(key)}
              className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors ${tab === key ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'}`}>{label} ({counts[key]})</button>
          ))}
        </div>
      </div>

      {shown.length === 0 && (
        <p className="bg-white rounded-xl border border-slate-200 px-5 py-12 text-center text-slate-500">
          {query ? 'No posts match this search.' : tab === 'waiting' ? 'Nothing is waiting for your approval.' : 'There are no posts here.'}
        </p>
      )}
      <ul className="space-y-4">
        {shown.map((b) => {
          const status = statusOf(b);
          const open = openId === b._id;
          return (
            <li key={b._id} className="bg-white rounded-xl border border-slate-200 p-5">
              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${STATUS[status].style}`}>{STATUS[status].label}</span>
              <h2 className="mt-2.5 text-lg font-semibold text-slate-900 break-words">{b.title}</h2>
              <p className="mt-1 text-sm text-slate-500 break-words">{b.author ? `${b.author.name} (${b.author.email})` : 'Deleted user'}, {date(b.createdAt)}, {b.category || 'General'}</p>
              {open && (
                <div className="mt-4 border-t border-slate-200 pt-4 max-w-3xl">
                  {b.coverImage && <img src={b.coverImage} alt="" className="mb-4 w-full max-w-md rounded-lg" />}
                  <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-800">{b.content}</p>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {status !== 'live' && <button type="button" disabled={busy === b._id} onClick={() => publish(b, true)} className={red}>{status === 'waiting' ? 'Approve and Publish' : 'Show on Website'}</button>}
                <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? '' : b._id)} className={line}>{open ? 'Close' : 'Read'}</button>
                <button type="button" onClick={() => setEditing(b)} className={line}>Edit</button>
                {status === 'live' && <button type="button" disabled={busy === b._id} onClick={() => publish(b, false)} className={line}>Hide</button>}
                <button type="button" disabled={busy === b._id} onClick={() => remove(b)} className={`${line} text-red-700`}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
