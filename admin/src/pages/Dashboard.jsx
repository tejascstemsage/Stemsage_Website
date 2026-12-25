import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Wrench,
  BookOpen,
  MessageSquareQuote,
  Newspaper,
  Image,
  Building2,
  FileText,
  Mail,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { contentTypes } from '../config/contentTypes';
import { STATUS, topicOf } from '../config/enquiries';
import { toCheck } from '../config/orders';
import { when } from '../config/ui';

const statCards = [
  { key: 'products', label: 'Products', icon: Package, color: 'bg-red-100 text-red-600', path: '/products' },
  { key: 'services', label: 'Services', icon: Wrench, color: 'bg-blue-100 text-blue-600', path: '/services' },
  { key: 'courses', label: 'Courses', icon: BookOpen, color: 'bg-green-100 text-green-600', path: '/courses' },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote, color: 'bg-purple-100 text-purple-600', path: '/testimonials' },
  { key: 'news', label: 'News', icon: Newspaper, color: 'bg-orange-100 text-orange-600', path: '/news' },
  { key: 'gallery', label: 'Gallery', icon: Image, color: 'bg-pink-100 text-pink-600', path: '/gallery' },
  { key: 'associations', label: 'Associations', icon: Building2, color: 'bg-cyan-100 text-cyan-600', path: '/associations' },
  { key: 'blogs', label: 'Blogs', icon: FileText, color: 'bg-teal-100 text-teal-600', path: '/blogs' },
];

// Count every item (active and hidden) via the admin endpoints, so the
// dashboard totals match what is actually stored, not just what is public.
async function fetchAdminCount(endpoint) {
  try {
    const res = await api.get(`/admin/${endpoint}`);
    const payload = res.data;
    if (Array.isArray(payload.data)) return payload.data.length;
    if (Array.isArray(payload)) return payload.length;
    if (typeof payload.count === 'number') return payload.count;
    return 0;
  } catch (err) {
    console.error(`Failed to load count for ${endpoint}:`, err);
    return 0;
  }
}

export default function Dashboard() {
  const [counts, setCounts] = useState({});
  const [messages, setMessages] = useState([]);
  const [waiting, setWaiting] = useState(0); // blog posts nobody has approved yet
  const [newOrders, setNewOrders] = useState(0);
  const [payments, setPayments] = useState(0); // screenshots nobody has checked yet
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);

        const countResults = await Promise.all(
          statCards.map(async (card) => ({
            key: card.key,
            count: await fetchAdminCount(contentTypes[card.key].endpoint),
          }))
        );

        const messagesRes = await api.get('/admin/contact');
        api.get('/admin/blogs').then((r) => setWaiting(r.data.data.filter((b) => !b.published && !b.publishedAt).length)).catch(() => {});

        api.get('/admin/orders').then((r) => { setNewOrders(r.data.data.filter((o) => o.status === 'new' && !toCheck(o)).length); setPayments(r.data.data.filter(toCheck).length); }).catch(() => {});

        const countMap = Object.fromEntries(countResults.map((r) => [r.key, r.count]));
        setCounts(countMap);
        setMessages(messagesRes.data.data?.slice(0, 5) || messagesRes.data?.slice(0, 5) || []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Overview of your STEMSAGE content</p>
      </div>

      {payments > 0 && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 font-medium text-slate-900">
          {payments === 1 ? '1 payment is' : `${payments} payments are`} waiting for you to check.
          <Link to="/orders" className="font-semibold text-red-700 underline underline-offset-4">Check now</Link>
        </p>
      )}

      {newOrders > 0 && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 font-medium text-slate-900">
          {newOrders === 1 ? '1 new order has' : `${newOrders} new orders have`} not been paid yet.
          <Link to="/orders" className="font-semibold text-red-700 underline underline-offset-4">Open orders</Link>
        </p>
      )}

      {waiting > 0 && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 font-medium text-slate-900">
          {waiting === 1 ? '1 blog post is' : `${waiting} blog posts are`} waiting for your approval.
          <Link to="/blogs" className="font-semibold text-red-700 underline underline-offset-4">Read and approve</Link>
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const count = counts[card.key] || 0;
          const Icon = card.icon;
          return (
            <Link key={card.key} to={card.path} className="bg-white rounded-xl border border-slate-200 p-5 hover:border-red-300 hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-xl ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-2xl font-bold text-slate-900">{count}</span>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-700">{card.label}</p>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <ArrowRight className="h-3 w-3" />
                  Manage
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Mail className="h-5 w-5 text-red-600" />
            Latest Enquiries
          </h2>
          <Link to="/enquiries" className="text-sm font-medium text-red-600 hover:text-red-700 flex items-center gap-1">
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Name', 'School', 'About', 'Status', 'Date'].map((h) => <th key={h} className="px-4 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider text-xs">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-500">No enquiries yet</td>
                </tr>
              ) : (
                messages.map((e) => (
                  <tr key={e._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium"><Link to={`/enquiries?open=${e._id}`} className="text-slate-900 underline-offset-4 hover:text-red-700 hover:underline">{e.name}</Link></td>
                    <td className="px-4 py-3 text-slate-700">{e.school || '—'}</td>
                    <td className="px-4 py-3 text-slate-700">{topicOf(e)}</td>
                    <td className="px-4 py-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[e.status].style}`}>{STATUS[e.status].label}</span></td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">{when(e.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}