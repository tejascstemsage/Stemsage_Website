/* Shared by the Orders page and the Dashboard. */
export const STATUS = {
  new: { label: 'New', style: 'bg-red-100 text-red-800' },
  confirmed: { label: 'Confirmed', style: 'bg-amber-100 text-amber-800' },
  shipped: { label: 'Shipped', style: 'bg-blue-100 text-blue-800' },
  delivered: { label: 'Delivered', style: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', style: 'bg-slate-200 text-slate-700' },
};
export const PAYMENT = { pending: 'Not paid', review: 'Payment to check', paid: 'Paid', failed: 'Payment failed' };

// what an admin has to do something about
export const toCheck = (o) => o.paymentStatus === 'review' && o.status !== 'cancelled';

// "paid" was once a status of its own; payment now has its own field
export const tidy = (o) => ({ ...o, history: o.history ?? [], proofs: o.proofs ?? [], ...(o.status === 'paid' && { status: 'confirmed', paymentStatus: 'paid' }) });
