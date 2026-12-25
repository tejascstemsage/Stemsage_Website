import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Wrench,
  BookOpen,
  MessageSquareQuote,
  Newspaper,
  Image,
  Building2,
  FileText,
  Mail,
  ShoppingBag,
  IndianRupee,
  Users
} from 'lucide-react';
import api from '../../services/api';
import { toCheck } from '../../config/orders';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/enquiries', label: 'Enquiries', icon: Mail },
  { path: '/orders', label: 'Orders', icon: ShoppingBag },
  { path: '/payment-details', label: 'Payment Details', icon: IndianRupee },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/services', label: 'Services', icon: Wrench },
  { path: '/courses', label: 'Courses', icon: BookOpen },
  { path: '/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { path: '/news', label: 'News', icon: Newspaper },
  { path: '/gallery', label: 'Gallery', icon: Image },
  { path: '/associations', label: 'Associations', icon: Building2 },
  { path: '/blogs', label: 'Blogs', icon: FileText },
  { path: '/users', label: 'Users', icon: Users },
];

export default function Sidebar({ open, onClose }) {
  const { pathname } = useLocation();
  const [fresh, setFresh] = useState({}); // new ones nobody has worked on yet
  useEffect(() => {
    const count = (path, endpoint, waiting) => api.get(`/admin/${endpoint}`).then((r) => setFresh((f) => ({ ...f, [path]: r.data.data.filter(waiting).length }))).catch(() => {});
    const both = () => { count('/enquiries', 'contact', (e) => e.status === 'NEW'); count('/orders', 'orders', (o) => o.status === 'new' || toCheck(o)); };
    both();
    window.addEventListener('inbox-changed', both);
    return () => window.removeEventListener('inbox-changed', both);
  }, [pathname]);

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 transition-[translate,visibility] duration-200 lg:visible lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'}`}>
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-600 inline-block"></span>
          STEMSAGE Admin
        </h1>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
              {fresh[item.path] > 0 && <span className="ml-auto rounded-full bg-white px-2 text-xs font-bold leading-5 text-red-700">{fresh[item.path]}<span className="sr-only"> new</span></span>}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}