import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { input, line, red, rupees, when } from '../../config/ui';

/* Screenshots are private, so they are loaded with the admin's login, not from a web address. */
function Screenshot({ order, proof }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let made = '';
    let live = true;
    api.get(`/admin/orders/${order}/proofs/${proof._id}`, { responseType: 'blob' })
      .then((r) => { if (live) { made = URL.createObjectURL(r.data); setUrl(made); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
  }, [order, proof._id]);
  if (failed) return <p className="text-sm text-red-700">The screenshot could not be loaded.</p>;
  if (!url) return <div className="h-56 w-40 animate-pulse rounded-lg bg-slate-200" />;
  return <a href={url} target="_blank" rel="noopener noreferrer" title="Open full size"><img src={url} alt="Payment screenshot from the customer" className="max-h-80 max-w-full rounded-lg border border-slate-300" /></a>;
}

/* What the customer sent, and the decision. usedIn: other orders with the same transaction ID. */
export default function PaymentCheck({ order: o, usedIn, onSaved }) {
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const proofs = [...(o.proofs ?? [])].reverse();
  const open = o.paymentStatus !== 'paid' && o.status !== 'cancelled';
  if (!proofs.length && !open) return null;

  const decide = async (received) => {
    if (received && !window.confirm(`Did ${rupees(o.totalAmount)} arrive in your bank or UPI app? The order will be confirmed, and ${o.customer.name} gets an email.`)) return;
    setBusy(true);
    try {
      const res = await api.post(`/admin/orders/${o._id}/payment`, { received, reason });
      (res.data.mailFailed ? toast.error : toast.success)(res.data.message, { duration: res.data.mailFailed ? 8000 : 4000 });
      onSaved(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No answer from the server. Reload the page to check before you try again.');
      setBusy(false);
    }
  };

  return (
    <section className={`mt-6 rounded-lg border p-4 sm:p-5 ${o.paymentStatus === 'review' ? 'border-amber-300 bg-amber-50' : 'border-slate-200'}`}>
      <h3 className="font-semibold text-slate-900">{o.paymentStatus === 'review' ? 'Payment to check' : proofs.length ? 'Payment screenshots' : 'No screenshot yet'}</h3>
      {proofs.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-6">
          {proofs.map((p) => (
            <li key={p._id} className="space-y-2 text-sm text-slate-700">
              <Screenshot order={o._id} proof={p} />
              <p>{when(p.at, true)}</p>
              <p>Transaction ID: <span className="break-all font-medium text-slate-900">{p.reference || 'Not given'}</span></p>
            </li>
          ))}
        </ul>
      )}
      {usedIn.length > 0 && open && <p className="mt-4 text-sm font-semibold text-red-700">Careful: this transaction ID was also used for {usedIn.map((x) => x.orderNumber).join(', ')}.</p>}
      {open && (
        <div className="mt-4 space-y-3">
          <p className="text-sm leading-relaxed text-slate-700">{o.paymentStatus === 'review' ? <>First look in your bank or UPI app for <b>{rupees(o.totalAmount)}</b>. A screenshot can be edited, so do not trust it alone.</> : 'The customer has not sent a new screenshot. If the money is already in your account, you can confirm it here.'}</p>
          {asking ? (
            <>
              <textarea aria-label="Why the payment is not confirmed" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} placeholder="Tell the customer what is wrong, for example: The amount in the screenshot is ₹299." className={input} />
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => decide(false)} className={red}>{busy ? 'Please wait…' : 'Send to Customer'}</button>
                <button type="button" disabled={busy} onClick={() => setAsking(false)} className={line}>Cancel</button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => decide(true)} className={red}>{busy ? 'Please wait…' : 'Payment Received'}</button>
              {o.paymentStatus === 'review' && <button type="button" disabled={busy} onClick={() => setAsking(true)} className={line}>Not Received</button>}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
