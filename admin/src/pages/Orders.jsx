import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Inbox, { Back, Facts, History, Tabs } from '../components/shared/Inbox';
import PaymentCheck from '../components/shared/PaymentCheck';
import { PAYMENT, STATUS, tidy, toCheck } from '../config/orders';
import { input, line, red, rupees, when, whatsapp } from '../config/ui';

const addressOf = (o) => {
  const a = o.shippingAddress;
  return [o.customer.name, a.line1, a.line2, `${a.city}, ${a.state} ${a.pincode}`].filter(Boolean).join('\n');
};
const NEXT = { new: 'confirmed', confirmed: 'shipped', shipped: 'delivered' };

/* Move the order along, and tell the customer about it. */
function Update({ order, onSaved }) {
  const [tab, setTab] = useState('update');
  const [v, setV] = useState(() => ({ status: order.status, paymentStatus: order.paymentStatus, courier: order.courier ?? '', trackingNumber: order.trackingNumber ?? '', notify: false, message: '' }));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setV((x) => ({ ...x, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const sending = v.status === 'shipped' || v.status === 'delivered';
  const same = ['status', 'paymentStatus', 'courier', 'trackingNumber'].every((k) => v[k].trim() === (order[k] ?? ''));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = tab === 'note'
        ? await api.post(`/admin/orders/${order._id}/notes`, { text: note })
        : await api.put(`/admin/orders/${order._id}`, { ...v, ...(!sending && { courier: undefined, trackingNumber: undefined }) });
      (res.data.mailFailed ? toast.error : toast.success)(res.data.message, { duration: res.data.mailFailed ? 8000 : 4000 });
      onSaved(res.data.data);
      if (tab === 'note') setNote('');
      else setV((x) => ({ ...x, ...(!res.data.mailFailed && { notify: false, message: '' }) }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'No answer from the server. Reload the page to check before you try again.');
    }
    setBusy(false);
  };

  return (
    <form onSubmit={save} className="space-y-4 border-t border-slate-200 bg-slate-50 p-5 sm:p-6">
      <Tabs items={[['update', 'Update order'], ['note', 'Private note']]} value={tab} onChange={setTab} />
      {tab === 'update' && same && NEXT[order.status] && order.paymentStatus === 'paid' && (
        <button type="button" onClick={() => setV((x) => ({ ...x, status: NEXT[order.status], notify: true }))} className={line}>Next step: {STATUS[NEXT[order.status]].label}</button>
      )}
      {tab === 'note' ? (
        <textarea aria-label="Private note" value={note} onChange={(e) => setNote(e.target.value)} rows={4} maxLength={2500} required placeholder="Please call before delivery." className={input} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">Order status
              <select value={v.status} onChange={set('status')} className={`mt-1.5 ${input}`}>{Object.entries(STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select>
            </label>
            <label className="text-sm font-medium text-slate-700">Payment
              <select value={v.paymentStatus} onChange={set('paymentStatus')} className={`mt-1.5 ${input}`}>{Object.entries(PAYMENT).filter(([k]) => k !== 'review' || order.paymentStatus === 'review').map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
            </label>
            {sending && <label className="text-sm font-medium text-slate-700">Courier<input value={v.courier} onChange={set('courier')} maxLength={100} placeholder="India Post" className={`mt-1.5 ${input}`} /></label>}
            {sending && <label className="text-sm font-medium text-slate-700">Tracking number<input value={v.trackingNumber} onChange={set('trackingNumber')} maxLength={100} className={`mt-1.5 ${input}`} /></label>}
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-900">
            <input type="checkbox" checked={v.notify} onChange={set('notify')} className="h-4 w-4 accent-red-600" /> Email this update to {order.customer.name}
          </label>
          {v.notify && <textarea aria-label="Extra words for the email" value={v.message} onChange={set('message')} rows={3} maxLength={2000} placeholder="Extra words for the email (optional)" className={input} />}
        </>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{tab === 'note' ? 'Only admins can see notes.' : v.notify ? <>The email has the order status and details. It goes to <span className="break-all font-medium text-slate-900">{order.customer.email}</span>.</> : 'The customer is not told.'}</p>
        <button type="submit" disabled={busy || (tab === 'update' && same && !v.notify)} className={red}>{busy ? 'Please wait…' : tab === 'note' ? 'Save Note' : v.notify ? 'Save and Send Email' : 'Save'}</button>
      </div>
    </form>
  );
}

function Details({ order: o, others, usedIn, onChange, onDelete, onOpen }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${addressOf(o)}\nPhone: ${o.customer.phone}`);
      toast.success('Address copied');
    } catch {
      toast.error('The address could not be copied. Please select it and copy it.');
    }
  };
  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="p-5 sm:p-6">
        <Back onClick={() => onOpen(null)}>All orders</Back>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div className="min-w-0">
            <h2 className="break-words text-xl font-bold text-slate-900">{o.customer.name}</h2>
            <p className="mt-0.5 text-slate-600">{o.orderNumber}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xl font-bold text-slate-900">{rupees(o.totalAmount)}</p>
            <p className={`mt-0.5 text-sm font-semibold ${o.paymentStatus === 'paid' ? 'text-green-700' : o.paymentStatus === 'review' ? 'text-amber-700' : 'text-red-700'}`}>{PAYMENT[o.paymentStatus]}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`tel:${o.customer.phone}`} className={line}>Call</a>
          <a href={whatsapp(o.customer.phone)} target="_blank" rel="noopener noreferrer" className={line}>WhatsApp</a>
          <button type="button" onClick={copy} className={line}>Copy Address</button>
          <button type="button" onClick={() => onDelete(o, `Delete order ${o.orderNumber} from ${o.customer.name}? This cannot be undone. To keep a record, set the status to Cancelled.`)} className={`${line} ml-auto text-red-700!`}>Delete</button>
        </div>
        <Facts rows={[
          ['Product', o.productTitle],
          ['Quantity and price', `${o.quantity} × ${rupees(o.unitPrice)}`],
          ['Deliver to', addressOf(o)],
          ['Note from the customer', o.notes],
          ['Phone', <a key="p" href={`tel:${o.customer.phone}`} className="hover:underline">{o.customer.phone}</a>],
          ['Email', <a key="m" href={`mailto:${o.customer.email}`} className="break-all hover:underline">{o.customer.email}</a>],
          ['Ordered', when(o.createdAt, true)],
          ['Courier', [o.courier, o.trackingNumber].filter(Boolean).join(', ')],
        ]} />
        <PaymentCheck order={o} usedIn={usedIn} onSaved={onChange} />
        {others.length > 0 && (
          <div className="mt-5">
            <h3 className="text-sm text-slate-500">Other orders from this person</h3>
            <ul className="mt-1.5 space-y-1.5">{others.map((x) => <li key={x._id}><button type="button" onClick={() => onOpen(x._id)} className="text-left text-sm font-medium text-red-700 underline underline-offset-4">{x.productTitle}, {when(x.createdAt)}</button></li>)}</ul>
          </div>
        )}
        <History items={o.history} title={(h) => (h.emailed ? 'Updated, customer emailed' : h.emailed === false ? 'Updated, but the email failed' : 'Updated')} />
      </div>
      <Update order={o} onSaved={onChange} />
    </article>
  );
}

const summary = (o) => ({ name: o.customer.name, second: `${o.productTitle}${o.quantity > 1 ? ` × ${o.quantity}` : ''}`, topic: `${rupees(o.totalAmount)}, ${PAYMENT[o.paymentStatus].toLowerCase()}` });
const ids = (o) => o.proofs.map((p) => p.reference?.replace(/\s/g, '').toLowerCase()).filter(Boolean);
const words = (o) => [...o.proofs.map((p) => p.reference), o.orderNumber, o.customer.name, o.customer.email, o.customer.phone, o.productTitle, o.shippingAddress.city, o.shippingAddress.pincode, o.trackingNumber];

export default function Orders() {
  return (
    <Inbox title="Orders" intro={'Placed with "Buy Now" on the website, newest first'} noun="order" endpoint="orders" statuses={STATUS} fresh="new" tidy={tidy} summary={summary} words={words} more={[['review', 'Payment to check', toCheck]]}>
      {/* a new payment status starts the forms fresh */}
      {({ item, items, change, remove, show }) => (
        <Details key={`${item._id}-${item.paymentStatus}`} order={item} usedIn={items.filter((x) => x._id !== item._id && ids(x).some((r) => ids(item).includes(r)))} others={items.filter((x) => x._id !== item._id && x.customer.email === item.customer.email)} onChange={change} onDelete={remove} onOpen={show} />
      )}
    </Inbox>
  );
}
