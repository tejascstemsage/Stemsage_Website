/* Styles and small helpers used by the admin's own pages. */
export const line = 'px-3 py-1.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap transition-colors';
export const red = 'px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 whitespace-nowrap transition-colors';
export const input = 'w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500';

export const when = (d, time = false) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...(time && { hour: 'numeric', minute: '2-digit' }) });
export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

// Indian numbers without a country code still need one for WhatsApp
export const whatsapp = (phone) => {
  const n = phone.replace(/\D/g, '').replace(/^0+/, '');
  return `https://wa.me/${n.length === 10 ? `91${n}` : n}`;
};
