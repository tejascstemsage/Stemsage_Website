import { useState } from 'react';
import { useController } from 'react-hook-form';
import { Loader2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const KINDS = {
  image: { url: '/admin/upload-image', accept: 'image/jpeg,image/png,image/webp', limit: 5, word: 'photo', help: 'JPG, PNG or WebP, up to 5 MB' },
  video: { url: '/admin/upload-video', accept: 'video/mp4,video/quicktime,video/webm', limit: 40, word: 'video', help: 'MP4, MOV or WebM, up to 40 MB' },
};
const urlOf = (v) => (typeof v === 'string' ? v : v?.url);

/* Uploads photos or a video as soon as they are chosen. onBusy keeps the form from
   being saved halfway; onPoster gets the still picture made from a video. */
export default function ImageUploader({ name, control, error, kind = 'image', multiple = false, onBusy, onPoster }) {
  const { field } = useController({ name, control });
  const [busy, setBusy] = useState(false);
  const k = KINDS[kind];
  const items = (multiple ? field.value ?? [] : [field.value]).filter(urlOf);

  const choose = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    const good = files.filter((f) => {
      const ok = k.accept.split(',').includes(f.type) && f.size <= k.limit * 1024 * 1024;
      if (!ok) toast.error(`${f.name} cannot be used. Please choose ${k.help}.`);
      return ok;
    });
    if (!good.length) return;
    setBusy(true);
    onBusy?.(true);
    const done = [];
    for (const f of good) {
      try {
        const body = new FormData();
        body.append('file', f);
        done.push((await api.post(k.url, body)).data.data);
      } catch (err) {
        toast.error(err.response?.data?.message || `The ${k.word} could not be uploaded. Please try again.`);
      }
    }
    if (done.length) {
      field.onChange(multiple ? [...items, ...done] : done[0]);
      if (done[0].poster) onPoster?.(done[0].poster);
    }
    setBusy(false);
    onBusy?.(false);
  };
  const remove = (i) => field.onChange(items.filter((_, n) => n !== i));

  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {items.map((v, i) => (
            <li key={urlOf(v)}>
              {kind === 'video'
                ? <video src={urlOf(v)} controls preload="metadata" className="h-56 rounded-lg border border-slate-200 bg-slate-900" />
                : <img src={urlOf(v)} alt="Current" className="h-36 max-w-full rounded-lg border border-slate-200 bg-slate-50 object-contain" />}
              {multiple && items.length > 1 && <button type="button" onClick={() => remove(i)} className="mt-1 text-sm font-medium text-red-600 hover:underline">Remove</button>}
            </li>
          ))}
        </ul>
      )}
      <label className={`flex cursor-pointer items-center gap-3 rounded-lg border border-dashed px-4 py-3 text-sm hover:border-red-400 hover:bg-red-50 ${error ? 'border-red-300 bg-red-50' : 'border-slate-300'} ${busy ? 'pointer-events-none opacity-60' : ''}`}>
        {busy ? <Loader2 className="h-5 w-5 animate-spin text-red-600" /> : <Upload className="h-5 w-5 text-slate-500" />}
        <span><span className="font-medium text-slate-800">{busy ? 'Uploading…' : `${items.length && !multiple ? 'Change' : 'Choose a'} ${k.word}`}</span> <span className="text-slate-500">{k.help}</span></span>
        <input type="file" accept={k.accept} multiple={multiple} disabled={busy} onChange={choose} className="sr-only" aria-label={`${items.length ? 'Change' : 'Choose'} ${k.word}`} />
      </label>
      {error && <p className="text-sm text-red-500">{error.message}</p>}
    </div>
  );
}
