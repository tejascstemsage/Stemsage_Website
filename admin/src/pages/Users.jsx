import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const statusOf = (u) => (!u.isActive ? 'blocked' : u.isEmailVerified ? 'valid' : 'unconfirmed');
const STATUS = {
  valid: { label: 'Valid', style: 'bg-green-100 text-green-800' },
  unconfirmed: { label: 'Email not confirmed', style: 'bg-amber-100 text-amber-800' },
  blocked: { label: 'Blocked', style: 'bg-red-100 text-red-800' },
};
const FILTERS = [['all', 'All'], ['valid', 'Valid'], ['unconfirmed', 'Not confirmed'], ['blocked', 'Blocked']];
const PAGE = 25;
const date = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Never');
const loginWith = (u) => [u.usesGoogle && 'Google', u.hasPassword && 'Password'].filter(Boolean).join(' + ') || 'None yet';

const buttonStyle = 'px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap transition-colors';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [state, setState] = useState('loading');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.data);
      setState('ready');
    } catch {
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c = { all: users.length, valid: 0, unconfirmed: 0, blocked: 0 };
    users.forEach((u) => { c[statusOf(u)] += 1; });
    return c;
  }, [users]);

  const query = search.trim().toLowerCase();
  const matches = users.filter((u) =>
    (filter === 'all' || statusOf(u) === filter) &&
    (!query || [u.name, u.email, u.phone].some((v) => v.toLowerCase().includes(query))));
  const pages = Math.max(1, Math.ceil(matches.length / PAGE));
  const current = Math.min(page, pages);
  const shown = matches.slice((current - 1) * PAGE, current * PAGE);

  const run = async (user, request, done) => {
    setBusy(user._id);
    try {
      const res = await request();
      toast.success(done || res.data.message);
      if (res.data.data) setUsers((all) => all.map((u) => (u._id === user._id ? res.data.data : u)));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy('');
    }
  };

  const sendLink = (user, kind) => {
    const what = kind === 'send-reset' ? 'password reset link' : 'confirmation link';
    if (window.confirm(`Email a ${what} to ${user.email}?`)) {
      run(user, () => api.post(`/admin/users/${user._id}/${kind}`));
    }
  };

  const setActive = (user, isActive) => {
    if (!isActive && !window.confirm(`Block ${user.name}? They will be logged out and cannot log in until you unblock them.`)) return;
    run(user, () => api.patch(`/admin/users/${user._id}/status`, { isActive }), isActive ? 'User unblocked' : 'User blocked');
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
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="text-slate-600">The users could not be loaded.</p>
        <button type="button" onClick={load} className={buttonStyle}>Try again</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="text-slate-500 mt-1">People with an account on the website. Admins are not shown here.</p>
      </div>

      <div className="flex flex-col xl:flex-row xl:items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search name, email or phone"
          aria-label="Search users"
          className="w-full xl:w-80 px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
        />
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => { setFilter(key); setPage(1); }}
              className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors ${
                filter === key ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {label} ({counts[key]})
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              {['User', 'Status', 'Logs in with', 'Joined', 'Last login', 'Actions'].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-500">{users.length ? 'No users match this search.' : 'No one has created an account yet.'}</td></tr>
            )}
            {shown.map((u) => {
              const status = STATUS[statusOf(u)];
              return (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-slate-500">{u.email}</p>
                    {u.phone && <p className="text-slate-500">{u.phone}</p>}
                  </td>
                  <td className="px-4 py-3"><span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${status.style}`}>{status.label}</span></td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{loginWith(u)}</td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{date(u.createdAt)}</td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{date(u.lastLogin)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {u.isActive && !u.isEmailVerified && (
                        <button type="button" disabled={busy === u._id} onClick={() => sendLink(u, 'send-confirmation')} className={buttonStyle}>Send confirmation link</button>
                      )}
                      {u.isActive && u.isEmailVerified && (
                        <button type="button" disabled={busy === u._id} onClick={() => sendLink(u, 'send-reset')} className={buttonStyle}>Send reset link</button>
                      )}
                      <button type="button" disabled={busy === u._id} onClick={() => setActive(u, !u.isActive)} className={`${buttonStyle} ${u.isActive ? 'text-red-700' : ''}`}>{u.isActive ? 'Block' : 'Unblock'}</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className={buttonStyle}>Previous</button>
          Page {current} of {pages}
          <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)} className={buttonStyle}>Next</button>
        </div>
      )}
    </div>
  );
}
