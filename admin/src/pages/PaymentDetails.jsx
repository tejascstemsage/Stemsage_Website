import { useCallback, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { QRCodeSVG } from 'qrcode.react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import ImageUploader from '../components/shared/ImageUploader';
import { input, line, red, when } from '../config/ui';

const EMPTY = { upiId: '', upiName: '', qrImage: null, accountName: '', accountNumber: '', accountAgain: '', ifsc: '', bankName: '', password: '' };
const toForm = (s) => ({ ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).filter((k) => s?.[k]).map((k) => [k, s[k]])), accountAgain: s?.accountNumber ?? '' });
const card = 'rounded-xl border border-slate-200 bg-white p-5 sm:p-6';

function Form({ saved, onSaved }) {
  const { register, handleSubmit, control, setValue, reset, formState: { isSubmitting, errors } } = useForm({ defaultValues: toForm(saved) });
  const v = useWatch({ control });
  const [uploading, setUploading] = useState(false);
  const field = (name, label, props = {}, rules = {}) => (
    <label className="block text-sm font-medium text-slate-700">{label}
      <input {...register(name, rules)} autoComplete="off" {...props} className={`mt-1.5 ${input}`} />
      {errors[name] && <span className="mt-1 block text-red-600">{errors[name].message}</span>}
    </label>
  );
  const save = async (d) => {
    try {
      const res = await api.put('/admin/payment-settings', { ...d, accountAgain: undefined, qrImage: d.qrImage?.url ?? d.qrImage ?? '' });
      toast.success(res.data.message);
      reset(toForm(res.data.data));
      onSaved(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'The payment details could not be saved. Please try again.', { duration: 7000 });
    }
  };
  return (
    <form onSubmit={handleSubmit(save)} noValidate className="max-w-3xl space-y-6">
      <section className={card}>
        <h2 className="text-lg font-semibold text-slate-900">UPI</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {field('upiId', 'UPI ID', { placeholder: 'name@bank' })}
          {field('upiName', 'Name on the UPI account')}
        </div>
        {v.upiId?.includes('@') && !v.qrImage && (
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <div className="rounded-lg border border-slate-200 p-3"><QRCodeSVG value={`upi://pay?pa=${v.upiId.trim()}&pn=${encodeURIComponent((v.upiName ?? '').trim())}&am=1.00&cu=INR&tn=Test`} size={132} /></div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">The website makes a QR code like this for every order, with the exact amount inside. This one is for ₹1. Scan it before you save, and check that your own name shows.</p>
          </div>
        )}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-sm font-medium text-slate-700">Your own QR picture (optional)</p>
          <p className="mb-3 mt-1 text-sm text-slate-600">Only if you must use a QR from your bank or a payment app. Customers then type the amount themselves.</p>
          <ImageUploader name="qrImage" control={control} onBusy={setUploading} />
          {v.qrImage && <button type="button" onClick={() => setValue('qrImage', null)} className={`mt-3 ${line}`}>Remove picture</button>}
        </div>
      </section>
      <section className={card}>
        <h2 className="text-lg font-semibold text-slate-900">Bank account</h2>
        <p className="mt-1 text-sm text-slate-600">Leave all of it empty if you only want UPI.</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {field('accountName', 'Account name')}
          {field('bankName', 'Bank and branch')}
          {field('accountNumber', 'Account number', { inputMode: 'numeric' })}
          {field('accountAgain', 'Account number again', { inputMode: 'numeric', onPaste: (e) => e.preventDefault() }, { validate: (x, all) => x.replace(/\s/g, '') === all.accountNumber.replace(/\s/g, '') || 'The two numbers are not the same.' })}
          {field('ifsc', 'IFSC')}
        </div>
      </section>
      <section className={card}>
        {field('password', 'Your admin password', { type: 'password', autoComplete: 'current-password' }, { required: 'Please write your password.' })}
        <p className="mt-2 text-sm text-slate-600">We ask because customers will send money to these details. Every change is also emailed to your team inbox.</p>
        <button type="submit" disabled={isSubmitting || uploading} className={`mt-5 ${red}`}>{isSubmitting ? 'Saving…' : 'Save Payment Details'}</button>
      </section>
    </form>
  );
}

export default function PaymentDetails() {
  const [saved, setSaved] = useState(null);
  const [state, setState] = useState('loading');
  const load = useCallback(async () => {
    try {
      setSaved((await api.get('/admin/payment-settings')).data.data);
      setState('ready');
    } catch {
      setState('error');
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const on = saved?.upiId || saved?.qrImage || saved?.accountNumber;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payment Details</h1>
        <p className="mt-1 text-sm text-slate-600">What customers see after they place an order</p>
        {state === 'ready' && <p className={`mt-3 text-sm font-medium ${on ? 'text-green-700' : 'text-red-700'}`}>{on ? `On the website. Last changed by ${saved.changedBy}, ${when(saved.updatedAt, true)}.` : 'Not set yet. Until you save them, customers only read that you will contact them about the payment.'}</p>}
      </div>
      {state === 'loading' && <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-red-600" /></div>}
      {state === 'error' && <div className="space-y-4"><p className="text-slate-600">The payment details could not be loaded.</p><button type="button" onClick={load} className={line}>Try again</button></div>}
      {state === 'ready' && <Form saved={saved} onSaved={setSaved} />}
    </div>
  );
}
